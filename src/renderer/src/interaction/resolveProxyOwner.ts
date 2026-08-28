import type { GestureEvent, Hand } from "../gesture/types";
import type { InteractionContext } from "./types";

const OPERATING_GESTURES = new Set(["pinch", "closed_fist"]);
const OPERATING_STATES = new Set(["held", "confirmed", "executed"]);

export interface ProxyHandState {
  context: InteractionContext;
  gesture: GestureEvent | null;
}

function isOperating(state: ProxyHandState): boolean {
  return (
    state.context.kind === "anatomy-interaction" &&
    !!state.gesture &&
    OPERATING_GESTURES.has(state.gesture.name) &&
    OPERATING_STATES.has(state.gesture.state)
  );
}

/**
 * Decides which hand holds the shared instrument this frame.
 *
 * interaction-model.md §15 guarantees exactly one active tool, so ownership
 * is exclusive. Previously ownership was granted only by a *confirmed*
 * gesture, which meant the instrument popped into existence on a pinch and
 * vanished the moment the pinch ended — the surgeon could never simply move
 * the instrument into position and look at it. Ownership is now a function
 * of where a hand is (its context) rather than an event it fired, so the
 * instrument tracks the hand continuously and pinching only decides whether
 * it *cuts* (that gating stays in HandToolProjector, unchanged).
 *
 * Precedence:
 *   1. A hand mid-operation keeps the instrument — never yank it out of a
 *      hand that is actively cutting.
 *   2. Right beats left (§29's role split: right manipulates instruments,
 *      left retracts).
 *   3. Otherwise whichever hand is over the anatomy.
 *
 * Pure and store-free, like resolveIntent.
 */
export function resolveProxyOwner(
  left: ProxyHandState,
  right: ProxyHandState,
  currentOwner: Hand | null,
): Hand | null {
  if (currentOwner === "right" && isOperating(right)) return "right";
  if (currentOwner === "left" && isOperating(left)) return "left";

  if (right.context.kind === "anatomy-interaction") return "right";
  if (left.context.kind === "anatomy-interaction") return "left";

  return null;
}
