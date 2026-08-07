import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import { MEDIAPIPE_WASM_BASE, HAND_LANDMARKER_MODEL_URL } from "./assetPaths";

interface UseHandLandmarkerResult {
  landmarker: HandLandmarker | null;
  loading: boolean;
  error: string | null;
}

/**
 * Loads the MediaPipe HandLandmarker task once (model + WASM runtime, both
 * vendored locally — see assetPaths.ts). CPU delegate: GPU delegate needs an
 * explicit canvas for its WebGL context, which adds setup complexity this
 * MVP doesn't need yet — CPU is simpler and reliable everywhere, revisit as
 * a performance optimization once the pipeline works end-to-end.
 */
export function useHandLandmarker(): UseHandLandmarkerResult {
  const [landmarker, setLandmarker] = useState<HandLandmarker | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_BASE);
        const instance = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: HAND_LANDMARKER_MODEL_URL,
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        if (cancelled) {
          instance.close();
          return;
        }
        landmarkerRef.current = instance;
        setLandmarker(instance);
        setLoading(false);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load hand landmark model.");
        setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
  }, []);

  return { landmarker, loading, error };
}
