import type { Hand, Landmark } from "./types";

export interface HandDetection {
  landmarks: Landmark[];
  confidence: number;
}

export interface BucketedHands {
  left: HandDetection | null;
  right: HandDetection | null;
}

/**
 * MediaPipe's HandLandmarkerResult.landmarks[i]/.handedness[i] are index-
 * paired with each other but NOT ordered left/right, and the arrays can be
 * length 0/1/2 on any given frame with no guaranteed continuity across
 * frames (a hand can be dropped and re-detected in either slot). This
 * buckets each frame's raw detections into stable left/right slots by each
 * detection's own top handedness category.
 *
 * Pure and store-free so it's unit-testable via a standalone script
 * without a real camera — see the P2 verification script.
 */
export function bucketHandResults(
  landmarksPerHand: Landmark[][],
  handednessPerHand: Array<Array<{ categoryName: string; score: number }>>,
): BucketedHands {
  const result: BucketedHands = { left: null, right: null };

  for (let i = 0; i < landmarksPerHand.length; i++) {
    const landmarks = landmarksPerHand[i];
    const topCategory = handednessPerHand[i]?.[0];
    // MediaPipe's "Left"/"Right" is from the subject's own perspective
    // (mirrored relative to a front-facing camera image) — lowercased
    // here, not re-mirrored. Unrecognized defaults to "right", matching
    // this session's existing fallback convention.
    const hand: Hand = topCategory?.categoryName === "Left" ? "left" : "right";
    const confidence = topCategory?.score ?? 0;

    const existing = result[hand];
    // Real MediaPipe edge case: two detections can both classify to the
    // same hand. Keep whichever is more confident rather than crashing or
    // silently dropping the frame.
    if (!existing || confidence > existing.confidence) {
      result[hand] = { landmarks, confidence };
    }
  }

  return result;
}
