import { useEffect, useRef } from "react";
import { classifyGesture } from "./classifyGesture";
import { GestureLifecycleTracker } from "./gestureLifecycle";
import { useAppStore } from "../store/appStore";
import type { Hand, Landmark } from "./types";

/**
 * Classifies + validates each hand's gesture independently, on every
 * landmark update already written to the store by useHandTracking —
 * deliberately doesn't run its own MediaPipe detection loop (that would
 * duplicate detectForVideo calls against the same video for no benefit).
 * Reacts to store changes instead of its own requestAnimationFrame loop.
 *
 * Two independent GestureLifecycleTracker instances, one per hand — the
 * class itself needed zero changes for this, it was already a clean
 * single-slot tracker; bimanual support is just running two of them.
 */
export function useGestureRecognizer(enabled: boolean) {
  const leftLandmarks = useAppStore((state) => state.hands.left.landmarks);
  const rightLandmarks = useAppStore((state) => state.hands.right.landmarks);
  const setActiveGesture = useAppStore((state) => state.setActiveGesture);
  const leftTracker = useRef<GestureLifecycleTracker>(new GestureLifecycleTracker());
  const rightTracker = useRef<GestureLifecycleTracker>(new GestureLifecycleTracker());

  useEffect(() => {
    const step = (hand: Hand, handLandmarks: Landmark[] | null, tracker: GestureLifecycleTracker) => {
      if (!enabled || !handLandmarks) {
        tracker.reset();
        setActiveGesture(hand, null);
        return;
      }

      const classification = classifyGesture(handLandmarks, hand);
      const wrist = handLandmarks[0];
      const event = tracker.step(classification, { x: wrist.x, y: wrist.y }, performance.now(), hand);

      if (event && (event.state === "confirmed" || event.state === "held")) {
        setActiveGesture(hand, event);
      } else if (event && event.state === "released") {
        setActiveGesture(hand, null);
      }
    };

    step("left", leftLandmarks, leftTracker.current);
    step("right", rightLandmarks, rightTracker.current);
  }, [enabled, leftLandmarks, rightLandmarks, setActiveGesture]);
}
