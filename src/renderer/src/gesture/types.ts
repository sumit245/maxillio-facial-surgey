/** MediaPipe's 21-point hand landmark output, normalized [0,1] within the video frame. */
export interface Landmark {
  x: number;
  y: number;
  z: number;
}

/** Gesture vocabulary for this milestone — single-hand only (gesture-specification.md §7-9). */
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
  hand: "left" | "right";
  duration: number;
  state: LifecycleState;
}

export interface ClassificationResult {
  gesture: GestureName;
  confidence: number;
}

/** Shared display labels — used by GestureReadout and the status bar. */
export const GESTURE_LABEL: Record<GestureName, string> = {
  open_hand: "Open Hand",
  closed_fist: "Closed Fist",
  pinch: "Pinch",
  index_point: "Index Point",
  palm_toward_camera: "Palm Toward Camera",
  none: "—",
};
