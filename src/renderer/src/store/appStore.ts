import { create } from "zustand";
import type { CameraStatus } from "../camera/types";
import type { AppNotification, PrecisionLevel } from "../types/status";
import { EMPTY_HAND_SLOT, type Hand, type HandSlot, type Landmark, type GestureEvent } from "../gesture/types";
import {
  interactionContextsEqual,
  type InteractionContext,
  type Intent,
  type SimEvent,
  type ToolbarActionId,
} from "../interaction/types";
import type { ToolContactState } from "../scene/toolContactState";
import type { ToolCategory } from "../types/tool";
import type { AnatomicalRegionId, ToolMark } from "../types/patient";
import { DEFAULT_ANATOMY_REFERENCE } from "../data/anatomyReference";

const MAX_TOOL_MARKS = 200;

/** Keeps the patient reachable — see translatePatientBy. */
const PATIENT_POSITION_LIMIT = 1.5;
function clampPatientAxis(value: number): number {
  return Math.min(Math.max(value, -PATIENT_POSITION_LIMIT), PATIENT_POSITION_LIMIT);
}

/** Positional equality for the canvas rect — DOMRect identity is useless
 * here because getBoundingClientRect() allocates a new object every call. */
function rectsEqual(a: DOMRect | null, b: DOMRect | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
}

function patchHandSlot(
  hands: { left: HandSlot; right: HandSlot },
  hand: Hand,
  patch: Partial<HandSlot>,
): { left: HandSlot; right: HandSlot } {
  return { ...hands, [hand]: { ...hands[hand], ...patch } };
}

export interface CameraTransform {
  position: [number, number, number];
  target: [number, number, number];
}

export interface CameraApi {
  reset: () => void;
  zoomStep: () => void;
  rotateStep: () => void;
  /** Continuous camera control (O7) — an arbitrary delta, not a fixed step. */
  rotateBy: (deltaRadians: number) => void;
  /** Continuous zoom (P6, Two-Hand Spread/Pinch) — scale < 1 dollies in. */
  zoomBy: (scale: number) => void;
  /** Continuous pan (P6, Two-Hand Translation) — CSS-px screen-space delta. */
  panBy: (deltaX: number, deltaY: number) => void;
  /** Converts a CSS-px screen-space delta into a world-space delta along the
   *  camera's screen plane, for moving the PATIENT rather than the camera.
   *  Returns [0,0,0] before OrbitControls has mounted. */
  screenDeltaToWorldDelta: (deltaX: number, deltaY: number) => [number, number, number];
  /** For session save/restore (O6). Null if OrbitControls hasn't mounted yet. */
  getTransform: () => CameraTransform | null;
  setTransform: (position: CameraTransform["position"], target: CameraTransform["target"]) => void;
}

/**
 * Rigid placement of the patient in world space (P-gesture "move the
 * patient"). Rotation is yaw only — the surgeon turns the head on the
 * table, they don't tumble it.
 *
 * Deliberately rigid, with NO scale: HandToolProjector tests the tool tip
 * against PATIENT's bounding spheres by transforming the tip into patient
 * space with a quaternion conjugate, which is only valid without scale.
 * Adding a scale field here would silently invalidate every collision test.
 */
export interface PatientTransform {
  rotationY: number;
  position: [number, number, number];
}

export const IDENTITY_PATIENT_TRANSFORM: PatientTransform = {
  rotationY: 0,
  position: [0, 0, 0],
};

interface AppState {
  // Tool selection (tool-specification.md §5/§25: only one active tool)
  selectedToolId: string | null;
  selectTool: (id: string) => void;
  deselectTool: () => void;

  // Which tool-palette category tab is open. Lives here rather than in
  // ToolPaletteWindow's local state so the gesture pipeline can switch tabs
  // — otherwise a hand could only ever reach the tools in whichever
  // category was last chosen with a mouse.
  activeToolCategory: ToolCategory;
  setActiveToolCategory: (category: ToolCategory) => void;

  // Which target a hand is currently dwelling on, for the cursor's progress
  // ring. Changes a few times a second (on target change), never per frame —
  // the ring itself is a CSS animation, so no progress value is stored.
  dwellTarget: { hand: Hand; key: string; startedAt: number } | null;
  setDwellTarget: (target: { hand: Hand; key: string; startedAt: number } | null) => void;

  // Patient placement, driven by navigation gestures when no tool is
  // equipped. Read imperatively via getState() in PatientTransformGroup and
  // HandToolProjector — nothing subscribes reactively, so rotating the
  // patient triggers no React re-renders.
  patientTransform: PatientTransform;
  rotatePatientBy: (deltaRadians: number) => void;
  translatePatientBy: (delta: [number, number, number]) => void;
  resetPatientTransform: () => void;

  // Procedure selection (Procedure tab, data-model.md §7) — informational
  // only, no procedure state machine exists yet (see placeholderStatus
  // below), so this just records which recommended procedure is active.
  selectedProcedureId: string | null;
  selectProcedure: (id: string) => void;

  // Precision mode — real, locally-toggleable even without a gesture module
  precisionMode: PrecisionLevel;
  setPrecisionMode: (mode: PrecisionLevel) => void;

  // Recording toggle (Window 3 "Record Session" / status bar "Recording Status")
  recording: boolean;
  toggleRecording: () => void;

  // Anatomy reference overlay (Window 4's read-only Sketchfab atlas layer,
  // AnatomyReferencePanel.tsx), toggled from Window 3. Lives in the store
  // rather than local component state because two separate things drive it:
  // the toolbar button (click or pinch) and useInteractionContext, which
  // must stop routing hands to the covered canvas while it's open.
  referencePanelOpen: boolean;
  toggleReferencePanel: () => void;
  closeReferencePanel: () => void;

  // Which atlas model the overlay shows (anatomyReference.ts ids). Stored
  // rather than kept in the panel's own state so a surgeon toggling
  // between atlas and workspace comes back to the model they were reading,
  // not to the first one in the list.
  referenceModelId: string;
  selectReferenceModel: (id: string) => void;

  // Treatment recommendation overlay (Window 4's TreatmentRecommendationPanel.tsx),
  // toggled from Window 3 — same pattern as referencePanelOpen above, for
  // the same two reasons (toolbar button + useInteractionContext gating).
  treatmentPanelOpen: boolean;
  toggleTreatmentPanel: () => void;
  closeTreatmentPanel: () => void;

  // Live from the Window 4 render loop
  fps: number;
  setFps: (fps: number) => void;

  // Imperative bridge so Window 3 (Context Toolbar) can drive the Window 4
  // camera (zoom/rotate/reset) without either component holding a direct
  // reference to the other. CameraRig registers itself here on mount.
  cameraApi: CameraApi | null;
  setCameraApi: (api: CameraApi | null) => void;

  // Same imperative-bridge pattern (P5) so a hand pinching a hovered
  // toolbar button (useIntentDispatcher.ts's "activate-toolbar-action"
  // intent) can invoke that button's real action without either side
  // holding a direct reference — GlobalActions.tsx registers its 9
  // callbacks here on mount, identical whether triggered by click or pinch.
  toolbarActions: Partial<Record<ToolbarActionId, () => void>>;
  registerToolbarAction: (id: ToolbarActionId, action: () => void) => void;

  // Mirrors useCamera()'s state so the status bar can read it without the hook
  cameraStatus: CameraStatus;
  cameraError: string | null;
  setCameraStatus: (status: CameraStatus) => void;
  setCameraError: (error: string | null) => void;

  // Notifications (ui-guidelines.md §20)
  notifications: AppNotification[];
  pushNotification: (message: string, severity?: AppNotification["severity"]) => void;
  dismissNotification: (id: string) => void;

  // procedureProgress stays mocked — no procedure state machine exists yet.
  // latencyMs is real (O8): set by useIntentDispatcher.ts from the delta
  // between the hand-detection timestamp below and the moment it actually
  // dispatches an action. Tracking/Gesture/Confidence used to live here
  // too; now read from the real fields below.
  placeholderStatus: {
    procedureProgress: string;
    latencyMs: number | null;
  };
  setLatencyMs: (ms: number | null) => void;

  // Real hand-tracking pipeline state, one slot per hand (N2+; split into
  // per-hand slots for bimanual tracking — see gesture/types.ts's HandSlot).
  hands: { left: HandSlot; right: HandSlot };
  setHandLandmarks: (hand: Hand, landmarks: Landmark[] | null, confidence: number | null) => void;

  // Timestamp of the last successful hand-landmark detection (O8) — the
  // start point for the detection-to-dispatch latency measurement, per hand.
  setLastHandDetectionTimestamp: (hand: Hand, timestamp: number | null) => void;

  // Index-fingertip position in viewport (CSS px) coordinates, used for
  // context/hover hit-testing against Window 2/3/4 DOM rects (N4+), per hand.
  setHandScreenPoint: (hand: Hand, point: { x: number; y: number } | null) => void;

  // Current confirmed/held gesture, or null (N3+), per hand.
  setActiveGesture: (hand: Hand, gesture: GestureEvent | null) => void;

  // Current interaction context (N4+), per hand. Keeps the equality-guard
  // discipline from the singular-store version (interactionContextsEqual)
  // scoped per hand, so a redundant same-value set doesn't churn that
  // hand's slot reference and cascade into unrelated re-renders.
  setInteractionContext: (hand: Hand, context: InteractionContext) => void;

  // Last resolved intent (N4+), per hand.
  setActiveIntent: (hand: Hand, intent: Intent | null) => void;

  // Window 4 canvas bounding rect, refreshed by useInteractionContext (N4+)
  canvasRect: DOMRect | null;
  setCanvasRect: (rect: DOMRect | null) => void;

  // Tool proxy in the Window 4 scene (N6+)
  toolProxyActive: boolean;
  toolProxyPosition: [number, number, number] | null;
  collisionActive: boolean;
  setToolProxyActive: (active: boolean) => void;
  setToolProxyPosition: (position: [number, number, number] | null) => void;
  setCollisionActive: (active: boolean) => void;

  // Which hand currently drives the one shared tool proxy (P3) —
  // interaction-model.md §15 "only one active surgical tool" still holds
  // with two hands; this is the arbitration state, not a second proxy.
  // Right pre-empts left (§29's role split); null when unowned.
  toolProxyOwnerHand: Hand | null;
  setToolProxyOwnerHand: (hand: Hand | null) => void;

  // Off-hand retraction (P9) — interaction-model.md §29's "tissue
  // retraction with one hand while operating with the other." Visual/
  // material-only (no soft-tissue mesh to deform), driven by the left
  // hand's closed_fist over a retractable region while right owns the
  // tool proxy — see HandToolProjector.tsx's second per-frame pass.
  retractedRegions: Partial<Record<AnatomicalRegionId, boolean>>;
  setRegionRetracted: (id: AnatomicalRegionId, retracted: boolean) => void;

  // Fine-grained contact lifecycle (O4), driven by toolContactState.ts's
  // ToolContactStateTracker — richer than collisionActive's plain boolean,
  // used for the proxy's color ramp.
  toolContactState: ToolContactState;
  setToolContactState: (state: ToolContactState) => void;

  // Persistent marks left by a Cutting tool while "operating" (O5) — capped
  // so a long session doesn't grow this unboundedly; oldest drop first.
  toolMarks: ToolMark[];
  pushToolMark: (mark: Omit<ToolMark, "id" | "timestamp">) => void;

  // Session identity (O6) — minted on boot, overwritten by useSessionPersistence
  // if a saved session is loaded, so repeated saves continue the same lineage.
  sessionId: string;
  sessionCreatedAt: number;
  setSessionMeta: (sessionId: string, createdAt: number) => void;

  // Event log (simulation-engine.md §24) — same append-only pattern as
  // notifications, not a new pub/sub library.
  events: SimEvent[];
  pushEvent: (type: SimEvent["type"], payload: unknown) => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedToolId: null,
  selectTool: (id) => set({ selectedToolId: id }),
  deselectTool: () => set({ selectedToolId: null }),

  activeToolCategory: "Cutting",
  setActiveToolCategory: (category) => set({ activeToolCategory: category }),

  dwellTarget: null,
  setDwellTarget: (target) =>
    set((state) =>
      state.dwellTarget?.key === target?.key && state.dwellTarget?.hand === target?.hand
        ? {}
        : { dwellTarget: target },
    ),

  patientTransform: IDENTITY_PATIENT_TRANSFORM,
  rotatePatientBy: (deltaRadians) =>
    set((state) => ({
      patientTransform: {
        ...state.patientTransform,
        rotationY: state.patientTransform.rotationY + deltaRadians,
      },
    })),
  translatePatientBy: (delta) =>
    set((state) => ({
      patientTransform: {
        ...state.patientTransform,
        // Clamped: without a bound the patient can be pushed out of frame
        // with no way to find it again short of a reset.
        position: [
          clampPatientAxis(state.patientTransform.position[0] + delta[0]),
          clampPatientAxis(state.patientTransform.position[1] + delta[1]),
          clampPatientAxis(state.patientTransform.position[2] + delta[2]),
        ],
      },
    })),
  resetPatientTransform: () => set({ patientTransform: IDENTITY_PATIENT_TRANSFORM }),

  selectedProcedureId: null,
  selectProcedure: (id) => set({ selectedProcedureId: id }),

  precisionMode: "standard",
  setPrecisionMode: (mode) => set({ precisionMode: mode }),

  recording: false,
  toggleRecording: () => set((state) => ({ recording: !state.recording })),

  referencePanelOpen: false,
  toggleReferencePanel: () => set((state) => ({ referencePanelOpen: !state.referencePanelOpen })),
  closeReferencePanel: () => set({ referencePanelOpen: false }),

  referenceModelId: DEFAULT_ANATOMY_REFERENCE.id,
  selectReferenceModel: (id) => set({ referenceModelId: id }),

  treatmentPanelOpen: false,
  toggleTreatmentPanel: () => set((state) => ({ treatmentPanelOpen: !state.treatmentPanelOpen })),
  closeTreatmentPanel: () => set({ treatmentPanelOpen: false }),

  fps: 0,
  setFps: (fps) => set({ fps }),

  cameraApi: null,
  setCameraApi: (api) => set({ cameraApi: api }),

  toolbarActions: {},
  registerToolbarAction: (id, action) =>
    set((state) => ({ toolbarActions: { ...state.toolbarActions, [id]: action } })),

  cameraStatus: "idle",
  cameraError: null,
  setCameraStatus: (status) => set({ cameraStatus: status }),
  setCameraError: (error) => set({ cameraError: error }),

  notifications: [],
  pushNotification: (message, severity = "info") =>
    set((state) => ({
      notifications: [
        ...state.notifications,
        { id: crypto.randomUUID(), message, severity, createdAt: Date.now() },
      ],
    })),
  dismissNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  placeholderStatus: {
    procedureProgress: "No procedure loaded",
    latencyMs: null,
  },
  setLatencyMs: (ms) =>
    set((state) => ({ placeholderStatus: { ...state.placeholderStatus, latencyMs: ms } })),

  hands: { left: EMPTY_HAND_SLOT, right: EMPTY_HAND_SLOT },
  setHandLandmarks: (hand, landmarks, confidence) =>
    set((state) => ({
      hands: patchHandSlot(state.hands, hand, { landmarks, detectionConfidence: confidence }),
    })),

  setLastHandDetectionTimestamp: (hand, timestamp) =>
    set((state) => ({
      hands: patchHandSlot(state.hands, hand, { lastDetectionTimestamp: timestamp }),
    })),

  setHandScreenPoint: (hand, point) =>
    set((state) => ({ hands: patchHandSlot(state.hands, hand, { screenPoint: point }) })),

  setActiveGesture: (hand, gesture) =>
    set((state) => ({ hands: patchHandSlot(state.hands, hand, { activeGesture: gesture }) })),

  setInteractionContext: (hand, context) =>
    set((state) =>
      interactionContextsEqual(state.hands[hand].interactionContext, context)
        ? {}
        : { hands: patchHandSlot(state.hands, hand, { interactionContext: context }) },
    ),

  setActiveIntent: (hand, intent) =>
    set((state) => ({ hands: patchHandSlot(state.hands, hand, { activeIntent: intent }) })),

  canvasRect: null,
  // Guarded: useInteractionContext re-measures the canvas every tracked
  // frame and getBoundingClientRect always returns a fresh DOMRect, so an
  // unguarded set churned the store 60x/sec with an identical rect.
  setCanvasRect: (rect) =>
    set((state) => (rectsEqual(state.canvasRect, rect) ? {} : { canvasRect: rect })),

  toolProxyActive: false,
  toolProxyPosition: null,
  collisionActive: false,
  setToolProxyActive: (active) => set({ toolProxyActive: active }),
  setToolProxyPosition: (position) => set({ toolProxyPosition: position }),
  setCollisionActive: (active) => set({ collisionActive: active }),

  toolProxyOwnerHand: null,
  setToolProxyOwnerHand: (hand) => set({ toolProxyOwnerHand: hand }),

  retractedRegions: {},
  setRegionRetracted: (id, retracted) =>
    set((state) => ({ retractedRegions: { ...state.retractedRegions, [id]: retracted } })),

  toolContactState: "idle",
  setToolContactState: (state) => set({ toolContactState: state }),

  toolMarks: [],
  pushToolMark: (mark) =>
    set((state) => ({
      toolMarks: [
        ...state.toolMarks,
        { ...mark, id: crypto.randomUUID(), timestamp: Date.now() },
      ].slice(-MAX_TOOL_MARKS),
    })),

  sessionId: crypto.randomUUID(),
  sessionCreatedAt: Date.now(),
  setSessionMeta: (sessionId, createdAt) => set({ sessionId, sessionCreatedAt: createdAt }),

  events: [],
  pushEvent: (type, payload) =>
    set((state) => ({
      events: [...state.events, { id: crypto.randomUUID(), type, payload, timestamp: Date.now() }],
    })),
}));
