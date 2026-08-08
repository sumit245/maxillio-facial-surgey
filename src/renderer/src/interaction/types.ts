import type { ToolId } from "../types/tool";

/**
 * interaction-model.md §7 — only one context active at a time. This
 * milestone only needs these four; Measurement/Annotation/Procedure/Session
 * contexts stay future.
 */
export type InteractionContext =
  | { kind: "idle" }
  | { kind: "tool-selection"; hoveredToolId: ToolId | null }
  | { kind: "camera-navigation" }
  | { kind: "anatomy-interaction" };

/**
 * Shallow semantic equality, not reference equality. useInteractionContext
 * re-derives a fresh object every effect run (including on every landmark
 * update, i.e. every frame once a real camera is active) — without this,
 * appStore.setInteractionContext would replace the store's reference every
 * time even when the actual context hasn't changed, cascading into
 * anything subscribed to it (e.g. useIntentDispatcher) re-running on pure
 * churn. A single-frame hand dropout should never spuriously reset state
 * downstream just because a fresh `{kind:"idle"}` literal was created.
 */
export function interactionContextsEqual(a: InteractionContext, b: InteractionContext): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "tool-selection" && b.kind === "tool-selection") {
    return a.hoveredToolId === b.hoveredToolId;
  }
  return true;
}

export type IntentName = "reset-camera" | "select-tool" | "spawn-or-move-tool-proxy";

/** Field names follow data-model.md §18's Intent entity. */
export interface Intent {
  intentId: string;
  name: IntentName;
  sourceGestureId: string;
  priority: number;
  confidence: number;
  status: "pending" | "dispatched";
  payload?: { toolId?: ToolId };
}

/** simulation-engine.md §24 event system — append-only, same pattern as
 * appStore's existing `notifications`, not a new pub/sub library. */
export interface SimEvent {
  id: string;
  type: "GestureRecognized" | "ToolSelected" | "ToolMoved" | "CollisionDetected" | "ToolOperating";
  payload: unknown;
  timestamp: number;
}
