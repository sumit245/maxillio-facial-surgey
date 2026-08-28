export interface Point2D {
  x: number;
  y: number;
}

export interface PointSmoother {
  /** `now` is a performance.now() timestamp in ms. */
  update(point: Point2D, now: number): Point2D;
  /** Call when the hand is lost, so the next detection doesn't interpolate
   *  across the gap and slide the cursor in from a stale position. */
  reset(): void;
}

/**
 * One Euro filter tuned for pixel-space cursor smoothing.
 *
 * Why this is load-bearing rather than polish: MediaPipe landmark noise is
 * roughly 0.005 in normalized units. mapHandToViewport amplifies the active
 * region (0.7 of the frame) across the full window width, so on a 1920px
 * display that noise lands at well over 10px of jitter — against toolbar
 * buttons around 32px. Dwell (which cancels on drift) would never converge,
 * and pinch-targeting small controls would feel broken.
 *
 * A plain low-pass can't solve this: enough smoothing to steady a resting
 * hand adds visible lag to deliberate movement. One Euro is adaptive — it
 * raises its cutoff with measured speed, so slow motion is filtered hard
 * (precision when aiming) while fast motion passes nearly untouched
 * (responsiveness when travelling).
 *
 * Pure and store-free; each hand owns its own instance.
 */

// Cutoff at rest, Hz. Lower = steadier hover, more lag when starting to move.
const MIN_CUTOFF = 1.0;
// How aggressively cutoff rises with speed (px/s). Higher = less lag while
// travelling, but jitter returns sooner as the hand slows.
const BETA = 0.007;
// Cutoff for the velocity estimate itself, Hz. Keeps noisy per-frame
// velocity from swinging the adaptive cutoff around.
const DERIVATIVE_CUTOFF = 1.0;
// Guards the 1/dt terms against a zero or absurd delta (first frame after a
// stall, or two detections landing on the same millisecond).
const MIN_DT_SECONDS = 1 / 240;
const MAX_DT_SECONDS = 1 / 15;

function smoothingFactor(dtSeconds: number, cutoffHz: number): number {
  const tau = 1 / (2 * Math.PI * cutoffHz);
  return 1 / (1 + tau / dtSeconds);
}

function lowPass(next: number, previous: number, alpha: number): number {
  return alpha * next + (1 - alpha) * previous;
}

export function createPointSmoother(): PointSmoother {
  let lastTime: number | null = null;
  let lastX = 0;
  let lastY = 0;
  let lastDx = 0;
  let lastDy = 0;

  return {
    update(point, now) {
      if (lastTime === null) {
        lastTime = now;
        lastX = point.x;
        lastY = point.y;
        lastDx = 0;
        lastDy = 0;
        return { x: point.x, y: point.y };
      }

      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(Math.max(rawDt, MIN_DT_SECONDS), MAX_DT_SECONDS);
      lastTime = now;

      const derivativeAlpha = smoothingFactor(dt, DERIVATIVE_CUTOFF);
      const dx = lowPass((point.x - lastX) / dt, lastDx, derivativeAlpha);
      const dy = lowPass((point.y - lastY) / dt, lastDy, derivativeAlpha);
      lastDx = dx;
      lastDy = dy;

      // Speed-adaptive cutoff, per axis.
      const alphaX = smoothingFactor(dt, MIN_CUTOFF + BETA * Math.abs(dx));
      const alphaY = smoothingFactor(dt, MIN_CUTOFF + BETA * Math.abs(dy));
      lastX = lowPass(point.x, lastX, alphaX);
      lastY = lowPass(point.y, lastY, alphaY);

      return { x: lastX, y: lastY };
    },

    reset() {
      lastTime = null;
      lastDx = 0;
      lastDy = 0;
    },
  };
}
