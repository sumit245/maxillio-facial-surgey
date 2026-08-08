export type TwoHandGestureName = "two-hand-spread" | "two-hand-pinch" | "two-hand-translation" | "none";

export interface TwoHandClassification {
  gesture: TwoHandGestureName;
  distanceDelta: number;
  midpointDelta: { x: number; y: number };
}

// Tunable MVP jitter thresholds, in CSS px (both hands' screenPoints are
// already in that unit — see useInteractionContext.ts) — starting points,
// not perceptually calibrated. Below these, two genuinely-still hands
// don't produce spurious zoom/pan noise.
const MIN_DISTANCE_DELTA_PX = 3;
const MIN_MIDPOINT_DELTA_PX = 3;

/**
 * gesture-specification.md §9's Two-Hand Spread (zoom in)/Two-Hand Pinch
 * (zoom out)/Two-Hand Translation (pan) — magnitude-driven continuous
 * controls, classified from the frame-to-frame change in inter-hand
 * distance and midpoint. Pure and store-free so it's unit-testable
 * without a real camera.
 *
 * Mutual exclusion by construction: whichever delta (distance vs.
 * midpoint) is larger this frame wins — a hand pair moving apart while
 * also drifting sideways doesn't zoom and pan simultaneously.
 */
export function classifyTwoHandGesture(
  leftPoint: { x: number; y: number },
  rightPoint: { x: number; y: number },
  prevDistance: number | null,
  prevMidpoint: { x: number; y: number } | null,
): TwoHandClassification {
  const distance = Math.hypot(rightPoint.x - leftPoint.x, rightPoint.y - leftPoint.y);
  const midpoint = { x: (leftPoint.x + rightPoint.x) / 2, y: (leftPoint.y + rightPoint.y) / 2 };

  if (prevDistance === null || prevMidpoint === null) {
    return { gesture: "none", distanceDelta: 0, midpointDelta: { x: 0, y: 0 } };
  }

  const distanceDelta = distance - prevDistance;
  const midpointDelta = { x: midpoint.x - prevMidpoint.x, y: midpoint.y - prevMidpoint.y };
  const midpointMagnitude = Math.hypot(midpointDelta.x, midpointDelta.y);

  let gesture: TwoHandGestureName = "none";
  if (Math.abs(distanceDelta) >= midpointMagnitude && Math.abs(distanceDelta) >= MIN_DISTANCE_DELTA_PX) {
    gesture = distanceDelta > 0 ? "two-hand-spread" : "two-hand-pinch";
  } else if (midpointMagnitude >= MIN_MIDPOINT_DELTA_PX) {
    gesture = "two-hand-translation";
  }

  return { gesture, distanceDelta, midpointDelta };
}
