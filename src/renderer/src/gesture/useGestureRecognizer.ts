import { useEffect, useRef } from "react";
import { classifyGesture } from "./classifyGesture";
import { GestureLifecycleTracker } from "./gestureLifecycle";
import { useAppStore } from "../store/appStore";
import type { Hand } from "./types";

/**
 * Classifies + validates the gesture on every landmark update already
 * written to the store by useHandTracking — deliberately doesn't run its
 * own MediaPipe detection loop (that would duplicate detectForVideo calls
 * against the same video for no benefit). Reacts to store changes instead
 * of its own requestAnimationFrame loop.
 *
 * P1: still single-hand in effect (right hand takes priority when both are
 * present, matching primaryHand.ts's convention) — P3 replaces this with
 * two independent GestureLifecycleTracker instances, one per hand.
 */
export function useGestureRecognizer(enabled: boolean) {
  const leftLandmarks = useAppStore((state) => state.hands.left.landmarks);
  const rightLandmarks = useAppStore((state) => state.hands.right.landmarks);
  const setActiveGesture = useAppStore((state) => state.setActiveGesture);
  const trackerRef = useRef<GestureLifecycleTracker>(new GestureLifecycleTracker());
  // Sticks to whichever hand was last active so a hand that just dropped
  // out still gets its OWN slot cleared, not whichever hand happens to
  // default when both are momentarily null.
  const activeHandRef = useRef<Hand>("right");

  useEffect(() => {
    // Ref read/written inside the effect, not during render — React's
    // rules-of-hooks.
    const hand: Hand = rightLandmarks ? "right" : leftLandmarks ? "left" : activeHandRef.current;
    const handLandmarks = hand === "right" ? rightLandmarks : leftLandmarks;
    activeHandRef.current = hand;

    if (!enabled || !handLandmarks) {
      trackerRef.current.reset();
      setActiveGesture(hand, null);
      return;
    }

    const classification = classifyGesture(handLandmarks, hand);
    const wrist = handLandmarks[0];
    const event = trackerRef.current.step(classification, { x: wrist.x, y: wrist.y }, performance.now(), hand);

    if (event && (event.state === "confirmed" || event.state === "held")) {
      setActiveGesture(hand, event);
    } else if (event && event.state === "released") {
      setActiveGesture(hand, null);
    }
  }, [enabled, leftLandmarks, rightLandmarks, setActiveGesture]);
}
