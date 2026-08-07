import { useEffect, type RefObject } from "react";
import { useHandLandmarker } from "./useHandLandmarker";
import { useAppStore } from "../store/appStore";

/**
 * Drives MediaPipe detection off the same visible <video> CameraView.tsx
 * already renders — no second hidden video on the same stream. Tied to
 * requestAnimationFrame rather than a fixed interval so detection rate
 * follows actual display refresh and backs off when the window isn't
 * visible.
 */
export function useHandTracking(videoRef: RefObject<HTMLVideoElement | null>, enabled: boolean) {
  const { landmarker } = useHandLandmarker();
  const setHandLandmarks = useAppStore((state) => state.setHandLandmarks);

  useEffect(() => {
    if (!enabled || !landmarker) {
      setHandLandmarks(null, null);
      return;
    }

    let rafId: number;

    const tick = () => {
      const video = videoRef.current;
      if (video && video.readyState >= 2) {
        const result = landmarker.detectForVideo(video, performance.now());
        const landmarks = result.landmarks[0] ?? null;
        const confidence = result.handedness[0]?.[0]?.score ?? null;
        setHandLandmarks(landmarks, confidence);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      setHandLandmarks(null, null);
    };
  }, [enabled, landmarker, videoRef, setHandLandmarks]);
}
