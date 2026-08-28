import { useEffect, type RefObject } from "react";
import { useHandLandmarker } from "./useHandLandmarker";
import { useAppStore } from "../store/appStore";
import { bucketHandResults } from "./bucketHandResults";
import { mirrorHandDetections } from "./mirrorDetections";
import { createLowLightEnhancer } from "./lowLightEnhance";

/**
 * Drives MediaPipe detection off the same visible <video> CameraView.tsx
 * already renders — no second hidden video on the same stream. Tied to
 * requestAnimationFrame rather than a fixed interval so detection rate
 * follows actual display refresh and backs off when the window isn't
 * visible.
 *
 * numHands:2 (useHandLandmarker.ts) means each frame's result can hold 0-2
 * detections in no guaranteed left/right order — bucketHandResults.ts
 * sorts them into stable slots every tick.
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
    const enhancer = createLowLightEnhancer();

    const tick = () => {
      const video = videoRef.current;
      if (video && video.readyState >= 2) {
        const frame = enhancer.process(video) ?? video;
        const result = landmarker.detectForVideo(frame, performance.now());
        // Raw camera frame in, so MediaPipe's handedness arrives inverted and
        // x runs opposite to the mirrored self-view. mirrorHandDetections
        // fixes both together — see the invariant in that module.
        const mirrored = mirrorHandDetections(result.landmarks, result.handedness);
        const { left, right } = bucketHandResults(mirrored.landmarks, mirrored.handedness);
        setHandLandmarks("left", left?.landmarks ?? null, left?.confidence ?? null);
        setHandLandmarks("right", right?.landmarks ?? null, right?.confidence ?? null);
        // O8's latency measurement start point — only a genuine detection
        // counts, not an empty frame. Independent per hand, so one hand
        // dropping out never corrupts the other hand's latency baseline.
        const now = performance.now();
        if (left) setLastHandDetectionTimestamp("left", now);
        if (right) setLastHandDetectionTimestamp("right", now);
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
