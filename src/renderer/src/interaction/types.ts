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
  type: "GestureRecognized" | "ToolSelected" | "ToolMoved" | "CollisionDetected";
  payload: unknown;
  timestamp: number;
}
