import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Raycaster, Vector2, Vector3, Plane } from "three";
import { useAppStore } from "../store/appStore";
import { PATIENT } from "../data/patient";
import { getToolCapsuleDims } from "./toolGeometry";
import { ToolContactStateTracker } from "./toolContactState";
import type { AnatomicalRegionId } from "../types/patient";

// A single RGB camera (interaction-model.md §8) has no depth/stereo input,
// so the hand's screen position projects onto a fixed depth plane rather
// than true 3D depth — moving the hand closer/further from the webcam
// does not move the proxy in world-Z, only left/right/up/down. A known
// MVP limitation, not a bug; true depth would need a depth/stereo camera.
const FIXED_DEPTH_Z = 0.5;

const raycaster = new Raycaster();
const plane = new Plane(new Vector3(0, 0, 1), -FIXED_DEPTH_Z);
const ndc = new Vector2();
const worldPoint = new Vector3();
const regionCenter = new Vector3();

/**
 * Mounted inside <Canvas>. Every frame: projects the hand's viewport
 * position (from useInteractionContext) onto a fixed-depth world plane,
 * and checks a bounding-sphere collision against each of PATIENT's
 * regions (Cranium/Mandible) rather than one whole-patient sphere, so
 * collisions can be attributed to a specific anatomical region. Renders
 * nothing itself — SurgicalTools.tsx reads the position/collision state
 * this writes to the store.
 */
function HandToolProjector() {
  const { camera } = useThree();
  const wasColliding = useRef(false);
  const contactTracker = useRef(new ToolContactStateTracker());

  useFrame(() => {
    const state = useAppStore.getState();
    if (!state.toolProxyActive || !state.handScreenPoint || !state.canvasRect) {
      if (wasColliding.current) {
        wasColliding.current = false;
        state.setCollisionActive(false);
      }
      const idleState = contactTracker.current.step(false, Infinity, 0, false);
      if (state.toolContactState !== idleState) state.setToolContactState(idleState);
      return;
    }

    const { handScreenPoint: point, canvasRect: rect } = state;
    ndc.set(((point.x - rect.left) / rect.width) * 2 - 1, -(((point.y - rect.top) / rect.height) * 2 - 1));
    raycaster.setFromCamera(ndc, camera);

    if (!raycaster.ray.intersectPlane(plane, worldPoint)) return;
    state.setToolProxyPosition([worldPoint.x, worldPoint.y, worldPoint.z]);

    const toolRadius = getToolCapsuleDims(state.selectedToolId).radius;

    let nearestRegionId: AnatomicalRegionId | null = null;
    let nearestRegionName = "";
    let nearestSurfaceDistance = Infinity;
    for (const region of PATIENT.regions) {
      regionCenter.set(...region.boundingSphere.center);
      const surfaceDistance = worldPoint.distanceTo(regionCenter) - region.boundingSphere.radius;
      if (surfaceDistance < nearestSurfaceDistance) {
        nearestSurfaceDistance = surfaceDistance;
        nearestRegionId = region.id;
        nearestRegionName = region.name;
      }
    }

    const colliding = nearestSurfaceDistance <= toolRadius;
    state.setCollisionActive(colliding);

    // "operating" (a real cut/action, not just contact) is O5's concern —
    // gated on gesture + tool category, not decided here. Always false
    // until that milestone wires it through.
    const contactState = contactTracker.current.step(true, nearestSurfaceDistance, toolRadius, false);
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
  });

  return null;
}

export default HandToolProjector;
