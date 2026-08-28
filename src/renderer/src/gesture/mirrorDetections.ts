import type { Landmark } from "./types";

export type HandednessCategories = Array<Array<{ categoryName: string; score: number }>>;

export interface MirroredDetections {
  landmarks: Landmark[][];
  handedness: HandednessCategories;
}

/**
 * Converts MediaPipe's raw (un-mirrored) detections into the mirrored
 * "selfie" convention the UI presents, by flipping landmark x AND swapping
 * the Left/Right handedness labels.
 *
 * ============================ INVARIANT ============================
 * These two flips are ONE atomic operation. Never apply either alone.
 *
 * Why the label swap is required at all: MediaPipe determines handedness
 * "assuming the input image is mirrored" (its documented contract) — a
 * chirality read that reverses under a horizontal flip. useHandTracking
 * feeds it the raw, un-flipped frame, so every label arrives inverted:
 * before this module existed, hands.left held the user's PHYSICAL RIGHT
 * hand. That silently reversed the tool-proxy arbitration
 * (useIntentDispatcher) and the "left retracts while right operates" rule
 * (HandToolProjector).
 *
 * Why they must travel together: classifyGesture's thumbSideScore is a
 * SIGNED 2D cross product, so mirroring x negates it; classifyGesture then
 * branches on that sign per hand ("right" expects positive). Flipping both
 * the sign and the label leaves palm_toward_camera detection correct.
 * Flipping only x inverts it — open_hand and palm_toward_camera swap.
 * ==================================================================
 *
 * Pure and store-free, matching bucketHandResults/classifyTwoHandGesture.
 * Runs before bucketHandResults, which needs no changes: it keeps reading
 * whatever label it is handed, and now that label is finally truthful.
 *
 * If anyone ever mirrors the pixels upstream instead (e.g. flipping the
 * frame in lowLightEnhance), DELETE this module rather than keeping both —
 * mirroring twice returns you to the raw orientation with inverted labels.
 */
export function mirrorHandDetections(
  landmarksPerHand: Landmark[][],
  handednessPerHand: HandednessCategories,
): MirroredDetections {
  return {
    landmarks: landmarksPerHand.map((landmarks) =>
      landmarks.map((point) => ({ ...point, x: 1 - point.x })),
    ),
    handedness: handednessPerHand.map((categories) =>
      categories.map((category) => ({
        ...category,
        categoryName:
          category.categoryName === "Left"
            ? "Right"
            : category.categoryName === "Right"
              ? "Left"
              : category.categoryName,
      })),
    ),
  };
}
