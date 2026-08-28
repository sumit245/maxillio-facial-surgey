import type { GestureEvent } from "../gesture/types";
import type { InteractionContext, Intent } from "./types";

/**
 * interaction-model.md §9 — the system never executes gestures directly.
 * Pure function: no store access, so it's trivially testable and it stays
 * true that multiple gestures could resolve to the same intent (adding one
 * is a new branch here, not a rewire of the dispatcher). Only resolves on
 * a "confirmed" gesture — never on raw per-frame classification.
 */
export function resolveIntent(gesture: GestureEvent, context: InteractionContext): Intent | null {
  if (gesture.state !== "confirmed") return null;

  // Camera reset is context-independent — interaction-model.md §20 "camera
  // interactions never modify anatomy," so it's always safe to allow.
  if (gesture.name === "palm_toward_camera") {
    return {
      intentId: crypto.randomUUID(),
      name: "reset-camera",
      sourceGestureId: gesture.gestureId,
      priority: 0,
      confidence: gesture.confidence,
      status: "pending",
    };
  }

  if (gesture.name === "pinch" && context.kind === "toolbar-interaction" && context.hoveredActionId) {
    return {
      intentId: crypto.randomUUID(),
      name: "activate-toolbar-action",
      sourceGestureId: gesture.gestureId,
      priority: 0,
      confidence: gesture.confidence,
      status: "pending",
      payload: { actionId: context.hoveredActionId },
    };
  }

  if (gesture.name === "pinch" && context.kind === "tool-selection" && context.hoveredToolId) {
    return {
      intentId: crypto.randomUUID(),
      name: "select-tool",
      sourceGestureId: gesture.gestureId,
      priority: 0,
      confidence: gesture.confidence,
      status: "pending",
      payload: { toolId: context.hoveredToolId },
    };
  }

  if (gesture.name === "pinch" && context.kind === "tool-category-selection" && context.hoveredCategoryId) {
    return {
      intentId: crypto.randomUUID(),
      name: "select-tool-category",
      sourceGestureId: gesture.gestureId,
      priority: 0,
      confidence: gesture.confidence,
      status: "pending",
      payload: { categoryId: context.hoveredCategoryId },
    };
  }

  // Anatomy interaction resolves to no Intent: the instrument now follows
  // the owning hand continuously (resolveProxyOwner, applied per frame in
  // HandToolProjector) rather than being spawned by a one-shot gesture, and
  // whether it actually cuts is gated there on a held pinch/fist.
  return null;
}

/**
 * Stable identity of whatever a hand is currently resting on, or null if it
 * isn't on a dwellable target. Used by useDwellActivation as its effect key:
 * because setInteractionContext is equality-guarded, this string stays
 * referentially stable while the hand hovers one target, so the dwell timer
 * is armed once per target rather than restarted every frame.
 */
export function dwellTargetKey(context: InteractionContext): string | null {
  if (context.kind === "tool-selection" && context.hoveredToolId) {
    return `tool:${context.hoveredToolId}`;
  }
  if (context.kind === "tool-category-selection" && context.hoveredCategoryId) {
    return `category:${context.hoveredCategoryId}`;
  }
  if (context.kind === "toolbar-interaction" && context.hoveredActionId) {
    return `toolbar:${context.hoveredActionId}`;
  }
  return null;
}

/**
 * The dwell counterpart to resolveIntent: what should happen when a hand
 * rests on a target long enough, with no gesture at all.
 *
 * SAFETY: dwell only ever reaches UI chrome. It must never resolve to
 * spawn-or-move-tool-proxy or any other anatomy action — otherwise merely
 * resting a hand over the workspace for a moment would drive a live
 * surgical instrument into the patient. Anatomy interaction stays
 * deliberate-gesture-only (pinch/fist), permanently. This is the same
 * principle as gesture != direct action (architecture.md §7): the more
 * accidental the trigger, the narrower what it may reach.
 *
 * Dwell still routes through an Intent rather than calling an action
 * directly, so both activation paths stay traceable in the same vocabulary.
 */
export function resolveDwellIntent(context: InteractionContext, confidence: number): Intent | null {
  const key = dwellTargetKey(context);
  if (!key) return null;

  const base = {
    intentId: crypto.randomUUID(),
    sourceGestureId: `dwell:${key}`,
    priority: 0,
    confidence,
    status: "pending" as const,
  };

  if (context.kind === "tool-selection" && context.hoveredToolId) {
    return { ...base, name: "select-tool", payload: { toolId: context.hoveredToolId } };
  }
  if (context.kind === "tool-category-selection" && context.hoveredCategoryId) {
    return { ...base, name: "select-tool-category", payload: { categoryId: context.hoveredCategoryId } };
  }
  if (context.kind === "toolbar-interaction" && context.hoveredActionId) {
    return { ...base, name: "activate-toolbar-action", payload: { actionId: context.hoveredActionId } };
  }
  return null;
}
