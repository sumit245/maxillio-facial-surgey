import type { ToolCategory, ToolId } from "../types/tool";

/** Window 3's 10 global-action buttons (GlobalActions.tsx) — one stable id
 * per button, used for both hand hit-testing (data-toolbar-action-id) and
 * the toolbarActions registry (appStore.ts). */
export type ToolbarActionId =
  | "undo"
  | "redo"
  | "zoom"
  | "rotate"
  | "reset-camera"
  | "save-snapshot"
  | "record"
  | "anatomy-reference"
  | "treatment-recommendation"
  | "help";

/**
 * interaction-model.md §7 — only one context active at a time (per hand).
 * Measurement/Annotation/Procedure/Session contexts stay future.
 */
export type InteractionContext =
  | { kind: "idle" }
  | { kind: "tool-selection"; hoveredToolId: ToolId | null }
  | { kind: "tool-category-selection"; hoveredCategoryId: ToolCategory | null }
  | { kind: "toolbar-interaction"; hoveredActionId: ToolbarActionId | null }
  | { kind: "camera-navigation" }
  | { kind: "anatomy-interaction" }
  | { kind: "two-hand-navigation" };

/**
 * Shallow semantic equality, not reference equality. useInteractionContext
 * re-derives a fresh object every effect run (including on every landmark
 * update, i.e. every frame once a real camera is active) — without this,
 * appStore.setInteractionContext would replace the store's reference every
 * time even when the actual context hasn't changed, cascading into
 * anything subscribed to it (e.g. useIntentDispatcher) re-running on pure
 * churn. A single-frame hand dropout should never spuriously reset state
 * downstream just because a fresh `{kind:"idle"}` literal was created.
 *
 * NOTE for future variants: the fallthrough returns true, so any kind
 * carrying a payload MUST get its own branch here. Omitting one fails
 * silently and confusingly — the store never updates, so the hover
 * highlight sticks on whichever item was touched first.
 */
export function interactionContextsEqual(a: InteractionContext, b: InteractionContext): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "tool-selection" && b.kind === "tool-selection") {
    return a.hoveredToolId === b.hoveredToolId;
  }
  if (a.kind === "tool-category-selection" && b.kind === "tool-category-selection") {
    return a.hoveredCategoryId === b.hoveredCategoryId;
  }
  if (a.kind === "toolbar-interaction" && b.kind === "toolbar-interaction") {
    return a.hoveredActionId === b.hoveredActionId;
  }
  return true;
}

export type IntentName =
  | "reset-camera"
  | "select-tool"
  | "select-tool-category"
  | "activate-toolbar-action";

/** Field names follow data-model.md §18's Intent entity. */
export interface Intent {
  intentId: string;
  name: IntentName;
  sourceGestureId: string;
  priority: number;
  confidence: number;
  status: "pending" | "dispatched";
  payload?: { toolId?: ToolId; actionId?: ToolbarActionId; categoryId?: ToolCategory };
}

/** simulation-engine.md §24 event system — append-only, same pattern as
 * appStore's existing `notifications`, not a new pub/sub library. */
export interface SimEvent {
  id: string;
  type: "GestureRecognized" | "ToolSelected" | "ToolMoved" | "CollisionDetected" | "ToolOperating";
  payload: unknown;
  timestamp: number;
}
