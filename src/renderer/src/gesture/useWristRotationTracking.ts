import { useEffect, useRef, type RefObject } from "react";
import { useAppStore } from "../store/appStore";
import type { Hand, Landmark } from "./types";

// Tunable MVP starting point — 1:1 maps wrist-angle delta to camera-angle
// delta. Whether this feels smooth (not jittery/oversensitive) can only be
// judged with a real hand in front of a real camera.
const ROTATE_SENSITIVITY = 1;

const WRIST_LANDMARK = 0;
const MIDDLE_MCP_LANDMARK = 9;

/**
 * gesture-specification.md §9 "Wrist Rotation -> Rotate camera" — a
 * continuous control, not a discrete gesture, so this bypasses
 * classifyGesture.ts/gestureLifecycle.ts entirely and computes the raw
 * angle of the wrist(0)->middle-MCP(9) vector directly from landmarks
 * every time they update, feeding the frame-to-frame delta into
 * cameraApi.rotateBy(). Runs independently per hand — each hand's own
 * open_hand gesture (held/confirmed, gesture-specification.md §5/§22's
 * stability guarantee) plus that hand's own interactionContext.kind ===
 * "camera-navigation" gates it. A hand that currently owns the shared tool
 * proxy (appStore.toolProxyOwnerHand) is excluded, so the operating hand
 * never also spins the camera — interaction-model.md §20 "camera
 * interactions never modify anatomy" holds in the bimanual case too.
 */
export function useWristRotationTracking(enabled: boolean): void {
  const leftLandmarks = useAppStore((state) => state.hands.left.landmarks);
  const rightLandmarks = useAppStore((state) => state.hands.right.landmarks);
  const lastAngleLeft = useRef<number | null>(null);
  const lastAngleRight = useRef<number | null>(null);

  useEffect(() => {
    const state = useAppStore.getState();

    const step = (hand: Hand, handLandmarks: Landmark[] | null, lastAngle: RefObject<number | null>) => {
      const gesture = state.hands[hand].activeGesture;
      const gated =
        enabled &&
        !!handLandmarks &&
        state.hands[hand].interactionContext.kind === "camera-navigation" &&
        state.toolProxyOwnerHand !== hand &&
        !!gesture &&
        gesture.name === "open_hand" &&
        (gesture.state === "held" || gesture.state === "confirmed");

      if (!gated) {
        lastAngle.current = null;
        return;
      }

      const wrist = handLandmarks[WRIST_LANDMARK];
      const middleMcp = handLandmarks[MIDDLE_MCP_LANDMARK];
      const angle = Math.atan2(middleMcp.y - wrist.y, middleMcp.x - wrist.x);

      if (lastAngle.current !== null) {
        let delta = angle - lastAngle.current;
        // Normalize to (-PI, PI] so crossing atan2's +/-PI wraparound never
        // produces a spurious near-2PI jump in a single frame.
        if (delta > Math.PI) delta -= 2 * Math.PI;
        if (delta < -Math.PI) delta += 2 * Math.PI;
        state.cameraApi?.rotateBy(delta * ROTATE_SENSITIVITY);
      }
      lastAngle.current = angle;
    };

    step("left", leftLandmarks, lastAngleLeft);
    step("right", rightLandmarks, lastAngleRight);
  }, [enabled, leftLandmarks, rightLandmarks]);
}
