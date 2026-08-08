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

  if ((gesture.name === "pinch" || gesture.name === "closed_fist") && context.kind === "anatomy-interaction") {
    return {
      intentId: crypto.randomUUID(),
      name: "spawn-or-move-tool-proxy",
      sourceGestureId: gesture.gestureId,
      priority: 0,
      confidence: gesture.confidence,
      status: "pending",
    };
  }

  return null;
}
