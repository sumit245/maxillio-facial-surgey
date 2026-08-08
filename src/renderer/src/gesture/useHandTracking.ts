import { useEffect, type RefObject } from "react";
import { useHandLandmarker } from "./useHandLandmarker";
import { useAppStore } from "../store/appStore";

/**
 * Drives MediaPipe detection off the same visible <video> CameraView.tsx
 * already renders — no second hidden video on the same stream. Tied to
 * requestAnimationFrame rather than a fixed interval so detection rate
 * follows actual display refresh and backs off when the window isn't
 * visible.
 *
 * P1: still single-hand (numHands:1, bumped to 2 in P2) — writes the one
 * detected hand into its real left/right slot and clears the other slot,
 * so at most one of hands.left/hands.right is ever populated here. P2
 * replaces the single-detection read below with bucketHandResults.ts.
 */
export function useHandTracking(videoRef: RefObject<HTMLVideoElement | null>, enabled: boolean) {
  const { landmarker } = useHandLandmarker();
  const setHandLandmarks = useAppStore((state) => state.setHandLandmarks);
  const setLastHandDetectionTimestamp = useAppStore((state) => state.setLastHandDetectionTimestamp);

  useEffect(() => {
    if (!enabled || !landmarker) {
      setHandLandmarks("left", null, null);
      setHandLandmarks("right", null, null);
      return;
    }

    let rafId: number;

    const tick = () => {
      const video = videoRef.current;
      if (video && video.readyState >= 2) {
        const result = landmarker.detectForVideo(video, performance.now());
        const landmarks = result.landmarks[0] ?? null;
        const handednessCategory = result.handedness[0]?.[0];
        const confidence = handednessCategory?.score ?? null;
        // MediaPipe's "Left"/"Right" is from the subject's own perspective
        // (mirrored relative to a front-facing camera image) — lowercased
        // here, not re-mirrored. Unrecognized defaults to "right", matching
        // this session's existing fallback convention (primaryHand.ts).
        const hand = handednessCategory?.categoryName === "Left" ? "left" : "right";
        const otherHand = hand === "left" ? "right" : "left";
        setHandLandmarks(hand, landmarks, confidence);
        setHandLandmarks(otherHand, null, null);
        // O8's latency measurement start point — only a genuine detection
        // counts, not an empty frame.
        if (landmarks) setLastHandDetectionTimestamp(hand, performance.now());
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      setHandLandmarks("left", null, null);
      setHandLandmarks("right", null, null);
    };
  }, [enabled, landmarker, videoRef, setHandLandmarks, setLastHandDetectionTimestamp]);
}
