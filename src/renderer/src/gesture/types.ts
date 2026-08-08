import type { InteractionContext, Intent } from "../interaction/types";

/** Shared hand-side discriminant — every per-hand store field/setter keys on this. */
export type Hand = "left" | "right";

/** MediaPipe's 21-point hand landmark output, normalized [0,1] within the video frame. */
export interface Landmark {
  x: number;
  y: number;
  z: number;
}

/** Gesture vocabulary (gesture-specification.md §7-9) — usable independently per hand. */
export type GestureName =
  | "open_hand"
  | "closed_fist"
  | "pinch"
  | "index_point"
  | "palm_toward_camera"
  | "none";

export type GestureCategory = "navigation" | "tool-selection" | "camera-control" | "confirmation";

/** gesture-specification.md §5/§22 — the detailed lifecycle (data-model.md §34 uses shorter wording;
 * this is the primary source since it's more granular). */
export type LifecycleState =
  | "idle"
  | "detected"
  | "validated"
  | "held"
  | "confirmed"
  | "executed"
  | "released";

/** Field names follow data-model.md §17's Gesture entity. */
export interface GestureEvent {
  gestureId: string;
  name: GestureName;
  category: GestureCategory;
  confidence: number;
  timestamp: number;
  hand: Hand;
  duration: number;
  state: LifecycleState;
}

export interface ClassificationResult {
  gesture: GestureName;
  confidence: number;
}

/**
 * All per-hand store state bundled into one slot (O-series/N-series work
 * modeled these as singular store fields; this session's bimanual work
 * splits the store into hands.left/hands.right, one HandSlot each).
 */
export interface HandSlot {
  landmarks: Landmark[] | null;
  detectionConfidence: number | null;
  /** O8's latency measurement start point, now per-hand. */
  lastDetectionTimestamp: number | null;
  /** Index-fingertip position in viewport (CSS px) — see useInteractionContext.ts. */
  screenPoint: { x: number; y: number } | null;
  activeGesture: GestureEvent | null;
  interactionContext: InteractionContext;
  activeIntent: Intent | null;
}

export const EMPTY_HAND_SLOT: HandSlot = {
  landmarks: null,
  detectionConfidence: null,
  lastDetectionTimestamp: null,
  screenPoint: null,
  activeGesture: null,
  interactionContext: { kind: "idle" },
  activeIntent: null,
};

/** Shared display labels — used by GestureReadout and the status bar. */
export const GESTURE_LABEL: Record<GestureName, string> = {
  open_hand: "Open Hand",
  closed_fist: "Closed Fist",
  pinch: "Pinch",
  index_point: "Index Point",
  palm_toward_camera: "Palm Toward Camera",
  none: "—",
};
