import { useEffect, useRef } from "react";
import { useAppStore } from "../store/appStore";
import type { Hand } from "./types";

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
 * cameraApi.rotateBy(). The discrete classifier's open_hand gesture is
 * still used as a GATE (must be held/confirmed, gesture-specification.md
 * §5/§22's stability guarantee) so an idle or closed hand doesn't spin the
 * camera. Requiring interactionContext.kind === "camera-navigation" (only
 * true when no tool is selected, per useInteractionContext.ts) keeps this
 * mutually exclusive with tool manipulation by construction — interaction-
 * model.md §20 "camera interactions never modify anatomy" — not by an
 * extra check here.
 *
 * P1: still single-hand in effect (right hand takes priority when both are
 * present) — P3 gates this per hand and excludes whichever hand currently
 * owns the tool proxy.
 */
export function useWristRotationTracking(enabled: boolean): void {
  const leftLandmarks = useAppStore((state) => state.hands.left.landmarks);
  const rightLandmarks = useAppStore((state) => state.hands.right.landmarks);
  const lastAngle = useRef<number | null>(null);
  const activeHandRef = useRef<Hand>("right");

  useEffect(() => {
    // Ref read/written inside the effect, not during render.
    const hand: Hand = rightLandmarks ? "right" : leftLandmarks ? "left" : activeHandRef.current;
    const handLandmarks = hand === "right" ? rightLandmarks : leftLandmarks;
    activeHandRef.current = hand;

    const state = useAppStore.getState();
    const gesture = state.hands[hand].activeGesture;
    const gated =
      enabled &&
      !!handLandmarks &&
      state.hands[hand].interactionContext.kind === "camera-navigation" &&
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
  }, [enabled, leftLandmarks, rightLandmarks]);
}
