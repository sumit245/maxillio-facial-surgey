import { useEffect, useRef } from "react";
import { useAppStore } from "../store/appStore";
import { mapHandToViewport } from "./mapHandToViewport";
import { createPointSmoother, type PointSmoother } from "./smoothPoint";
import type { Hand, Landmark } from "./types";

const INDEX_FINGERTIP_LANDMARK = 8;

/**
 * Owns each hand's viewport screen point: map -> smooth -> latch -> store.
 *
 * Previously this lived inline in useInteractionContext, mapping into the
 * <video> element's own rect — which confined the cursor to the camera panel
 * and made the tool palette, toolbar and 3D workspace physically
 * unreachable. It now maps to the whole viewport (mapHandToViewport).
 *
 * Why this is a separate hook rather than staying in useInteractionContext:
 * that hook's deps include selectedToolId/referencePanelOpen/
 * treatmentPanelOpen, so it re-runs with *identical* landmarks whenever any
 * of those change. Stepping a stateful filter twice on the same input (with
 * dt ~ 0) would corrupt it. This hook depends only on the landmarks, so each
 * frame is filtered exactly once.
 *
 * The latch: landmark 8 physically travels toward the thumb as a pinch
 * closes, so the cursor lurches at the exact moment of activation and the
 * click can land on the wrong target. Once a gesture reaches `confirmed`,
 * the point is frozen until the gesture ends, so intents resolve against
 * where the user was aiming when they started the pinch.
 */
export function useHandScreenPoints(enabled: boolean): void {
  const leftLandmarks = useAppStore((state) => state.hands.left.landmarks);
  const rightLandmarks = useAppStore((state) => state.hands.right.landmarks);
  const setHandScreenPoint = useAppStore((state) => state.setHandScreenPoint);

  const smoothers = useRef<Record<Hand, PointSmoother>>({
    left: createPointSmoother(),
    right: createPointSmoother(),
  });
  const latched = useRef<Record<Hand, { x: number; y: number } | null>>({ left: null, right: null });

  useEffect(() => {
    const state = useAppStore.getState();
    const now = performance.now();

    const step = (hand: Hand, handLandmarks: Landmark[] | null) => {
      if (!enabled || !handLandmarks) {
        smoothers.current[hand].reset();
        latched.current[hand] = null;
        setHandScreenPoint(hand, null);
        return;
      }

      const gesture = state.hands[hand].activeGesture;
      const gestureActive = gesture?.state === "confirmed" || gesture?.state === "executed";

      // Hold the pre-pinch position for as long as the gesture is live.
      if (gestureActive && latched.current[hand]) {
        setHandScreenPoint(hand, latched.current[hand]);
        return;
      }
      if (!gestureActive) latched.current[hand] = null;

      const mapped = mapHandToViewport(handLandmarks[INDEX_FINGERTIP_LANDMARK], {
        width: window.innerWidth,
        height: window.innerHeight,
      });
      const smoothed = smoothers.current[hand].update(mapped, now);
      const point = { x: smoothed.x, y: smoothed.y };

      if (gestureActive) latched.current[hand] = point;
      setHandScreenPoint(hand, point);
    };

    step("left", leftLandmarks);
    step("right", rightLandmarks);
  }, [enabled, leftLandmarks, rightLandmarks, setHandScreenPoint]);
}
