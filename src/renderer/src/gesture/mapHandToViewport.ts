import type { Landmark } from "./types";

export interface ViewportSize {
  width: number;
  height: number;
}

/**
 * The sub-rectangle of the camera frame that maps to the full screen.
 *
 * Mapping the whole frame 1:1 would be unusable: reaching the screen's
 * corners would mean putting your fingertip at the very edge of the camera's
 * view, where MediaPipe's tracking degrades and the hand is half out of
 * frame. Restricting to a central band means comfortable, in-frame movement
 * covers everything, at the cost of amplifying motion (and jitter — hence
 * smoothPoint.ts, which is not optional).
 *
 * X and Y are deliberately different: people sweep a hand sideways far more
 * easily than up and down, so the vertical band is tighter to avoid
 * requiring an uncomfortable reach for the top and bottom of the screen.
 * These are the primary feel-tuning knobs — widen for precision, narrow for
 * less required movement.
 */
const ACTIVE_X_MIN = 0.15;
const ACTIVE_X_MAX = 0.85;
const ACTIVE_Y_MIN = 0.2;
const ACTIVE_Y_MAX = 0.8;

function normalize(value: number, min: number, max: number): number {
  const t = (value - min) / (max - min);
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

/**
 * Maps a normalized landmark (already mirrored by mirrorDetections.ts) onto
 * viewport CSS pixels, so the hand cursor can address the entire window
 * rather than only the camera panel it is filmed in.
 *
 * Clamped, so a hand drifting outside the active region parks the cursor on
 * the nearest edge instead of flying off-screen — the cursor stays visible
 * and recoverable.
 *
 * Pure and store-free, matching bucketHandResults/classifyTwoHandGesture.
 */
export function mapHandToViewport(indexTip: Landmark, viewport: ViewportSize): { x: number; y: number } {
  return {
    x: normalize(indexTip.x, ACTIVE_X_MIN, ACTIVE_X_MAX) * viewport.width,
    y: normalize(indexTip.y, ACTIVE_Y_MIN, ACTIVE_Y_MAX) * viewport.height,
  };
}
