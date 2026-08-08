import type { Hand, HandSlot } from "./types";

/**
 * Interim single-hand selector (P1) — picks whichever hand currently has
 * landmarks, defaulting to "right" if neither does (matches the old
 * singular-store code's `handedness ?? "right"` default). Used by hooks
 * that haven't yet been upgraded to loop both hands independently; P3
 * replaces these call sites with real per-hand loops and this helper stops
 * being used there. Right-priority-when-both-present is a deliberate,
 * forward-compatible choice — it's the same "right pre-empts left" rule
 * P3's tool-proxy ownership arbitration formalizes.
 */
export function pickPrimaryHand(hands: { left: HandSlot; right: HandSlot }): Hand {
  if (hands.right.landmarks) return "right";
  if (hands.left.landmarks) return "left";
  return "right";
}
