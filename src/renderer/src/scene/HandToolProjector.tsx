import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Raycaster, Vector2, Vector3, Plane, Quaternion } from "three";
import { useAppStore } from "../store/appStore";
import { resolveProxyOwner } from "../interaction/resolveProxyOwner";
import { PATIENT } from "../data/patient";
import { TOOLS } from "../data/tools";
import { getToolCapsuleDims } from "./toolGeometry";
import { ToolContactStateTracker } from "./toolContactState";
import { ACTION_LABEL, ACTION_LEAVES_MARK, getToolActionType } from "./toolAction";
import type { AnatomicalRegionId } from "../types/patient";

// A single RGB camera (interaction-model.md §8) has no depth/stereo input,
// so the hand's screen position projects onto a fixed depth plane rather
// than true 3D depth — moving the hand closer/further from the webcam
// does not move the proxy in world-Z, only left/right/up/down. A known
// MVP limitation, not a bug; true depth would need a depth/stereo camera.
// 0.4 sits at the front teeth/lips/maxilla-ridge area — the real mesh's
// touchable surface after data/patient.ts's calibration against the
// actual GLB geometry (was 0.5, well past every region's front edge when
// the old primitive-tuned spheres were replaced by the real skull+mouth
// meshes, which is a large part of why contact rarely registered).
const FIXED_DEPTH_Z = 0.4;

// interaction-model.md §13's "Touch" gating (O5) — a mark is only left
// when the tool is genuinely operating (see isOperating() below), and
// even then throttled so a held gesture doesn't flood toolMarks.
const MARK_THROTTLE_MS = 80;
const OPERATING_GESTURES = new Set(["pinch", "closed_fist"]);
const OPERATING_LIFECYCLE_STATES = new Set(["held", "confirmed"]);

// P9's off-hand retraction gate — mirrors toolContactState.ts's
// HOVER_DISTANCE scale (0.15, same world-unit space as PATIENT's bounding
// spheres): "close enough" to a retractable region's surface, not
// necessarily exact contact.
const RETRACTION_TRIGGER_DISTANCE = 0.15;
const RETRACTION_GESTURES = new Set(["closed_fist"]);
const RETRACTION_LIFECYCLE_STATES = new Set(["held", "confirmed"]);

const raycaster = new Raycaster();
const plane = new Plane();
const ndc = new Vector2();
const worldPoint = new Vector3();
const retractionWorldPoint = new Vector3();
const regionCenter = new Vector3();
const localPoint = new Vector3();
const retractionLocalPoint = new Vector3();
const planePoint = new Vector3();
const planeNormal = new Vector3();
const patientQuaternion = new Quaternion();
const patientPosition = new Vector3();
const yAxis = new Vector3(0, 1, 0);

/**
 * Rebuilds the projection plane each frame so it always faces the camera
 * and always passes through the patient's own working depth.
 *
 * It used to be a fixed world plane (normal +Z at z=0.4). That silently
 * degenerated in two ways: orbiting the camera made the ray near-parallel
 * to the plane, so intersectPlane returned nothing or a wildly distant
 * point; and once the patient could be rotated, the anatomy simply left the
 * plane while the instrument stayed pinned to it. Anchoring the plane to
 * the patient and facing it at the camera means hand motion maps 1:1 to
 * screen motion at the anatomy's depth, for any camera and any patient pose.
 */
function updateProjectionPlane(
  camera: { getWorldDirection: (target: Vector3) => Vector3 },
  transform: { rotationY: number; position: [number, number, number] },
): void {
  patientQuaternion.setFromAxisAngle(yAxis, transform.rotationY);
  patientPosition.set(...transform.position);
  planePoint.set(0, 0, FIXED_DEPTH_Z).applyQuaternion(patientQuaternion).add(patientPosition);
  camera.getWorldDirection(planeNormal);
  plane.setFromNormalAndCoplanarPoint(planeNormal, planePoint);
}

/**
 * World -> patient-local. PATIENT's bounding spheres are authored in the
 * patient's own frame, so once the patient can be moved the tool tip has to
 * come into that frame before any distance test.
 *
 * Uses the quaternion conjugate rather than a Matrix4 inverse: cheaper, and
 * it makes the rigid-only assumption explicit — this is wrong the moment
 * anyone puts a scale on the patient group, which is why
 * PatientTransformGroup forbids one.
 */
function worldToPatientLocal(
  world: Vector3,
  transform: { rotationY: number; position: [number, number, number] },
  target: Vector3,
): Vector3 {
  patientQuaternion.setFromAxisAngle(yAxis, transform.rotationY);
  patientPosition.set(...transform.position);
  return target.copy(world).sub(patientPosition).applyQuaternion(patientQuaternion.conjugate());
}

/** Shared by the owner-hand pass and the off-hand retraction pass — the
 * same "viewport point -> NDC -> raycast -> plane world point" sequence,
 * writing into a caller-supplied scratch vector so each pass keeps its own
 * result without the two overwriting each other. */
function projectHandToWorld(
  point: { x: number; y: number },
  rect: DOMRect,
  camera: Parameters<Raycaster["setFromCamera"]>[1],
  target: Vector3,
): boolean {
  ndc.set(((point.x - rect.left) / rect.width) * 2 - 1, -(((point.y - rect.top) / rect.height) * 2 - 1));
  raycaster.setFromCamera(ndc, camera);
  return !!raycaster.ray.intersectPlane(plane, target);
}

/**
 * Mounted inside <Canvas>. Every frame: projects the hand's viewport
 * position (from useInteractionContext) onto a fixed-depth world plane,
 * and checks a bounding-sphere collision against each of PATIENT's
 * regions AND teeth (P8 — Tooth's shape is a structural superset of what
 * this loop reads: id/name/boundingSphere) rather than one whole-patient
 * sphere, so collisions can be attributed to a specific anatomical region
 * or tooth. Renders nothing itself — SurgicalTools.tsx reads the
 * position/collision state this writes to the store.
 *
 * Driven by whichever hand owns the shared tool proxy (appStore.
 * toolProxyOwnerHand — set by useIntentDispatcher.ts's arbitration, P3),
 * not just "whichever hand exists" — interaction-model.md §15 still
 * guarantees only one active tool. A second pass below handles the off
 * hand's retraction gesture (P9) — independent of whether the owner
 * hand's own raycast succeeds this particular frame.
 */
function HandToolProjector() {
  const { camera } = useThree();
  const wasColliding = useRef(false);
  const wasOperating = useRef(false);
  const lastMarkTime = useRef(0);
  const contactTracker = useRef(new ToolContactStateTracker());
  // Which retractable region the left hand is currently holding, if any —
  // so a store write only fires on an actual transition, mirroring
  // wasColliding/wasOperating's edge-triggering above.
  const retractedRegionId = useRef<AnatomicalRegionId | null>(null);

  useFrame(() => {
    const state = useAppStore.getState();
    const patientTransform = state.patientTransform;

    // Ownership is now derived every frame from where each hand is, rather
    // than granted by a confirmed gesture — that's what lets the instrument
    // follow the hand continuously instead of only existing mid-pinch.
    const ownerHand = state.selectedToolId
      ? resolveProxyOwner(
          { context: state.hands.left.interactionContext, gesture: state.hands.left.activeGesture },
          { context: state.hands.right.interactionContext, gesture: state.hands.right.activeGesture },
          state.toolProxyOwnerHand,
        )
      : null;
    if (state.toolProxyOwnerHand !== ownerHand) state.setToolProxyOwnerHand(ownerHand);
    const proxyActive = ownerHand !== null;
    if (state.toolProxyActive !== proxyActive) state.setToolProxyActive(proxyActive);

    // Must precede every projectHandToWorld call below — the plane depends
    // on both the live camera orientation and the patient's current pose.
    updateProjectionPlane(camera, patientTransform);

    // Off-hand retraction (P9) — interaction-model.md §29's "tissue
    // retraction with one hand while operating with the other." Only
    // engages once right genuinely owns the shared proxy, the precedence
    // rule that lets closed_fist mean two different things safely.
    const leftScreenPoint = state.hands.left.screenPoint;
    const leftGesture = state.hands.left.activeGesture;
    let currentlyRetracting = false;
    if (ownerHand === "right" && leftScreenPoint && state.canvasRect) {
      if (projectHandToWorld(leftScreenPoint, state.canvasRect, camera, retractionWorldPoint)) {
        // Into the patient's frame before measuring — the regions below are
        // authored in patient-local coordinates.
        worldToPatientLocal(retractionWorldPoint, patientTransform, retractionLocalPoint);
        let nearestRetractableId: AnatomicalRegionId | null = null;
        let nearestRetractableDistance = Infinity;
        for (const region of PATIENT.regions) {
          if (!region.retractable) continue;
          regionCenter.set(...region.boundingSphere.center);
          const surfaceDistance = retractionLocalPoint.distanceTo(regionCenter) - region.boundingSphere.radius;
          if (surfaceDistance < nearestRetractableDistance) {
            nearestRetractableDistance = surfaceDistance;
            nearestRetractableId = region.id;
          }
        }
        currentlyRetracting =
          !!nearestRetractableId &&
          nearestRetractableDistance <= RETRACTION_TRIGGER_DISTANCE &&
          !!leftGesture &&
          RETRACTION_GESTURES.has(leftGesture.name) &&
          RETRACTION_LIFECYCLE_STATES.has(leftGesture.state);

        if (currentlyRetracting && nearestRetractableId && retractedRegionId.current !== nearestRetractableId) {
          if (retractedRegionId.current) state.setRegionRetracted(retractedRegionId.current, false);
          state.setRegionRetracted(nearestRetractableId, true);
          retractedRegionId.current = nearestRetractableId;
        }
      }
    }
    if (!currentlyRetracting && retractedRegionId.current) {
      state.setRegionRetracted(retractedRegionId.current, false);
      retractedRegionId.current = null;
    }

    const hand = ownerHand;
    const handScreenPoint = hand ? state.hands[hand].screenPoint : null;
    if (!proxyActive || !hand || !handScreenPoint || !state.canvasRect) {
      if (wasColliding.current) {
        wasColliding.current = false;
        state.setCollisionActive(false);
      }
      wasOperating.current = false;
      const idleState = contactTracker.current.step(false, Infinity, 0, false);
      if (state.toolContactState !== idleState) state.setToolContactState(idleState);
      return;
    }

    if (!projectHandToWorld(handScreenPoint, state.canvasRect, camera, worldPoint)) return;
    state.setToolProxyPosition([worldPoint.x, worldPoint.y, worldPoint.z]);

    const toolRadius = getToolCapsuleDims(state.selectedToolId).radius;

    // Into the patient's frame once, then every region/tooth test below is
    // the original untransformed comparison.
    worldToPatientLocal(worldPoint, patientTransform, localPoint);

    let nearestRegionId: AnatomicalRegionId | null = null;
    let nearestRegionName = "";
    let nearestSurfaceDistance = Infinity;
    for (const region of [...PATIENT.regions, ...PATIENT.teeth]) {
      regionCenter.set(...region.boundingSphere.center);
      const surfaceDistance = localPoint.distanceTo(regionCenter) - region.boundingSphere.radius;
      if (surfaceDistance < nearestSurfaceDistance) {
        nearestSurfaceDistance = surfaceDistance;
        nearestRegionId = region.id;
        nearestRegionName = region.name;
      }
    }

    const colliding = nearestSurfaceDistance <= toolRadius;
    state.setCollisionActive(colliding);

    // "Operating" — a real Touch interaction, not just contact — requires
    // genuine contact AND a held/confirmed pinch/fist (the gesture
    // lifecycle's own stability guarantee, so a fleeting frame never
    // qualifies) AND a tool whose category maps to a real action
    // (tool-specification.md §22's Interaction Matrix, see toolAction.ts) —
    // no longer just Cutting tools.
    const selectedTool = TOOLS.find((t) => t.id === state.selectedToolId);
    const actionType = getToolActionType(selectedTool);
    const gesture = state.hands[hand].activeGesture;
    const operating =
      colliding &&
      !!actionType &&
      !!gesture &&
      OPERATING_GESTURES.has(gesture.name) &&
      OPERATING_LIFECYCLE_STATES.has(gesture.state);

    const contactState = contactTracker.current.step(true, nearestSurfaceDistance, toolRadius, operating);
    if (state.toolContactState !== contactState) state.setToolContactState(contactState);

    if (colliding && !wasColliding.current) {
      state.pushEvent("CollisionDetected", {
        toolId: state.selectedToolId,
        regionId: nearestRegionId,
        regionName: nearestRegionName,
        contactPoint: [worldPoint.x, worldPoint.y, worldPoint.z],
      });
      state.pushNotification(`Tool contact detected: ${nearestRegionName}`, "warning");
    }
    wasColliding.current = colliding;

    if (operating && !wasOperating.current && actionType) {
      state.pushEvent("ToolOperating", {
        toolId: state.selectedToolId,
        regionId: nearestRegionId,
        regionName: nearestRegionName,
        actionType,
      });
      state.pushNotification(`${ACTION_LABEL[actionType]} ${nearestRegionName}`, "info");
    }
    wasOperating.current = operating;

    if (operating && nearestRegionId && actionType && ACTION_LEAVES_MARK[actionType]) {
      const now = performance.now();
      if (now - lastMarkTime.current >= MARK_THROTTLE_MS) {
        lastMarkTime.current = now;
        state.pushToolMark({
          regionId: nearestRegionId,
          // Patient-local, not world: ToolMarks renders inside
          // PatientTransformGroup, so a mark stays on the tissue it was made
          // in when the patient is later turned or moved.
          position: [localPoint.x, localPoint.y, localPoint.z],
          toolId: state.selectedToolId ?? "",
        });
      }
    }
  });

  return null;
}

export default HandToolProjector;
