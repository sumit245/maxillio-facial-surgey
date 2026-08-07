import { useEffect, useRef } from "react";
import { classifyGesture } from "./classifyGesture";
import { GestureLifecycleTracker } from "./gestureLifecycle";
import { useAppStore } from "../store/appStore";

/**
 * Classifies + validates the gesture on every landmark update already
 * written to the store by useHandTracking — deliberately doesn't run its
 * own MediaPipe detection loop (that would duplicate detectForVideo calls
 * against the same video for no benefit). Reacts to store changes instead
 * of its own requestAnimationFrame loop.
 */
export function useGestureRecognizer(enabled: boolean) {
  const handLandmarks = useAppStore((state) => state.handLandmarks);
  const handedness = useAppStore((state) => state.handedness);
  const setActiveGesture = useAppStore((state) => state.setActiveGesture);
  const trackerRef = useRef<GestureLifecycleTracker>(new GestureLifecycleTracker());

  useEffect(() => {
    if (!enabled || !handLandmarks) {
      trackerRef.current.reset();
      setActiveGesture(null);
      return;
    }

    const hand = handedness ?? "right";
    const classification = classifyGesture(handLandmarks, hand);
    const wrist = handLandmarks[0];
    const event = trackerRef.current.step(classification, { x: wrist.x, y: wrist.y }, performance.now(), hand);

    if (event && (event.state === "confirmed" || event.state === "held")) {
      setActiveGesture(event);
    } else if (event && event.state === "released") {
      setActiveGesture(null);
    }
  }, [enabled, handLandmarks, handedness, setActiveGesture]);
}
