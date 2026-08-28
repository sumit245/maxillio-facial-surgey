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
    // Lowercased as-is, never re-interpreted: callers are responsible for
    // handing in truthful labels. mirrorDetections.ts runs immediately
    // before this and corrects MediaPipe's raw labels, which are inverted
    // because it assumes mirrored input and we capture un-mirrored frames.
    // Unrecognized defaults to "right", matching the existing fallback.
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
