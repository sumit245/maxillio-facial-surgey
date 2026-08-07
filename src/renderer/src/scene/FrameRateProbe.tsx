import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAppStore } from "../store/appStore";

const SAMPLE_INTERVAL_MS = 500;

/**
 * Samples the render loop and writes a rolling FPS average into appStore —
 * the one status-bar value that's genuinely live rather than a placeholder.
 */
function FrameRateProbe() {
  const setFps = useAppStore((state) => state.setFps);
  const frameCount = useRef(0);
  const lastSampleTime = useRef<number | null>(null);

  useFrame(() => {
    const now = performance.now();
    if (lastSampleTime.current === null) {
      lastSampleTime.current = now;
    }
    frameCount.current += 1;
    const elapsed = now - lastSampleTime.current;
    if (elapsed >= SAMPLE_INTERVAL_MS) {
      setFps(Math.round((frameCount.current * 1000) / elapsed));
      frameCount.current = 0;
      lastSampleTime.current = now;
    }
  });

  return null;
}

export default FrameRateProbe;
