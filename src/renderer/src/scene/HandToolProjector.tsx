import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Raycaster, Vector2, Vector3, Plane } from "three";
import { useAppStore } from "../store/appStore";

// A single RGB camera (interaction-model.md §8) has no depth/stereo input,
// so the hand's screen position projects onto a fixed depth plane rather
// than true 3D depth — moving the hand closer/further from the webcam
// does not move the proxy in world-Z, only left/right/up/down. A known
// MVP limitation, not a bug; true depth would need a depth/stereo camera.
const FIXED_DEPTH_Z = 0.5;
// PatientPlaceholder (a capsule, radius 0.55) treated as a bounding sphere
// centered at the origin, plus the tool proxy's own radius and a margin —
// a deliberate simplification of its real capsule geometry.
const COLLISION_RADIUS = 0.75;

const raycaster = new Raycaster();
const plane = new Plane(new Vector3(0, 0, 1), -FIXED_DEPTH_Z);
const ndc = new Vector2();
const worldPoint = new Vector3();

/**
 * Mounted inside <Canvas>. Every frame: projects the hand's viewport
 * position (from useInteractionContext) onto a fixed-depth world plane,
 * and checks a bounding-sphere collision against the placeholder patient.
 * Renders nothing itself — SurgicalTools.tsx reads the position/collision
 * state this writes to the store.
 */
function HandToolProjector() {
  const { camera } = useThree();
  const wasColliding = useRef(false);

  useFrame(() => {
    const state = useAppStore.getState();
    if (!state.toolProxyActive || !state.handScreenPoint || !state.canvasRect) {
      if (wasColliding.current) {
        wasColliding.current = false;
        state.setCollisionActive(false);
      }
      return;
    }

    const { handScreenPoint: point, canvasRect: rect } = state;
    ndc.set(((point.x - rect.left) / rect.width) * 2 - 1, -(((point.y - rect.top) / rect.height) * 2 - 1));
    raycaster.setFromCamera(ndc, camera);

    if (!raycaster.ray.intersectPlane(plane, worldPoint)) return;
    state.setToolProxyPosition([worldPoint.x, worldPoint.y, worldPoint.z]);

    const distanceToPatientCenter = worldPoint.length();
    const colliding = distanceToPatientCenter <= COLLISION_RADIUS;
    state.setCollisionActive(colliding);

    if (colliding && !wasColliding.current) {
      state.pushEvent("CollisionDetected", {
        toolId: state.selectedToolId,
        contactPoint: [worldPoint.x, worldPoint.y, worldPoint.z],
      });
      state.pushNotification("Tool contact detected", "warning");
    }
    wasColliding.current = colliding;
  });

  return null;
}

export default HandToolProjector;
