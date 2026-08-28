import { useAppStore } from "../../store/appStore";
import { TOOLS } from "../../data/tools";
import { PROCEDURES } from "../../data/procedures";
import { GESTURE_LABEL } from "../../gesture/types";
import type { GestureName } from "../../gesture/types";
import type { PrecisionLevel } from "../../types/status";
import type { ToolContactState } from "../../scene/toolContactState";
import StatusItem from "./StatusItem";
import styles from "./status-bar.module.css";

const TOOL_STATE_LABEL: Record<ToolContactState, string> = {
  idle: "—",
  approaching: "Approaching",
  hovering: "Hovering",
  contact: "Contact",
  operating: "Operating",
  leaving: "Leaving",
};

const PRECISION_CYCLE: PrecisionLevel[] = ["standard", "fine", "microsurgical"];
const PRECISION_LABEL: Record<PrecisionLevel, string> = {
  standard: "Standard",
  fine: "Fine",
  microsurgical: "Microsurgery",
};

const CAMERA_LABEL: Record<string, string> = {
  idle: "Not started",
  requesting: "Requesting…",
  active: "Connected",
  denied: "Denied",
  unavailable: "Not found",
  error: "Error",
};

/**
 * Always-visible status bar (ui-guidelines.md §13), items in spec order:
 * Tracking, Gesture, Camera, Selected Tool, Precision Mode, Procedure
 * Progress, Recording Status, Frame Rate, Latency — Tracking/Gesture split
 * into L/R pairs for bimanual tracking (the bar already scrolls
 * horizontally if it overflows, so this is safe to add). Latency is real
 * (O8) — the delta between the last successful hand-landmark detection and
 * the moment useIntentDispatcher.ts actually dispatches an action, so it
 * only updates once per confirmed-gesture action rather than continuously.
 * Procedure Progress shows the selected recommended procedure's name once
 * chosen from the Procedure tab; step-by-step tracking remains a
 * placeholder — no procedure state machine exists yet.
 */
function StatusBar() {
  const placeholder = useAppStore((state) => state.placeholderStatus);
  const cameraStatus = useAppStore((state) => state.cameraStatus);
  const selectedToolId = useAppStore((state) => state.selectedToolId);
  const selectedProcedureId = useAppStore((state) => state.selectedProcedureId);
  const precisionMode = useAppStore((state) => state.precisionMode);
  const setPrecisionMode = useAppStore((state) => state.setPrecisionMode);
  const recording = useAppStore((state) => state.recording);
  const fps = useAppStore((state) => state.fps);
  // Primitives, not the `hands.left/right` slot objects: patchHandSlot
  // (appStore.ts) allocates a fresh slot every landmark write, so subscribing
  // to the slot re-rendered this bar — and all 12 StatusItems, plus the
  // TOOLS/PROCEDURES scans below — 60x/sec. Nothing here displays a
  // per-frame-varying value, so with primitives it renders only on real
  // state changes.
  const leftTracking = useAppStore((state) => state.hands.left.landmarks !== null);
  const rightTracking = useAppStore((state) => state.hands.right.landmarks !== null);
  const leftGesture = useAppStore((state) => state.hands.left.activeGesture?.name ?? null);
  const rightGesture = useAppStore((state) => state.hands.right.activeGesture?.name ?? null);
  const toolContactState = useAppStore((state) => state.toolContactState);

  const selectedTool = TOOLS.find((tool) => tool.id === selectedToolId);
  const selectedProcedure = PROCEDURES.find((procedure) => procedure.id === selectedProcedureId);
  const trackingLabel = (tracking: boolean) => (tracking ? "Tracking" : "No hand detected");
  const gestureLabel = (gesture: GestureName | null) => (gesture ? GESTURE_LABEL[gesture] : "—");

  const cyclePrecision = () => {
    const nextIndex = (PRECISION_CYCLE.indexOf(precisionMode) + 1) % PRECISION_CYCLE.length;
    setPrecisionMode(PRECISION_CYCLE[nextIndex]);
  };

  return (
    <div className={styles.bar}>
      <StatusItem label="L Tracking">{trackingLabel(leftTracking)}</StatusItem>
      <StatusItem label="R Tracking">{trackingLabel(rightTracking)}</StatusItem>
      <StatusItem label="L Gesture">{gestureLabel(leftGesture)}</StatusItem>
      <StatusItem label="R Gesture">{gestureLabel(rightGesture)}</StatusItem>
      <StatusItem label="Camera">{CAMERA_LABEL[cameraStatus]}</StatusItem>
      <StatusItem label="Selected Tool">{selectedTool ? selectedTool.name : "None"}</StatusItem>
      <StatusItem label="Tool State">{TOOL_STATE_LABEL[toolContactState]}</StatusItem>
      <StatusItem label="Precision Mode">
        <button type="button" className={styles.precisionButton} onClick={cyclePrecision}>
          {PRECISION_LABEL[precisionMode]}
        </button>
      </StatusItem>
      <StatusItem label="Procedure Progress" muted>
        {selectedProcedure ? selectedProcedure.name : placeholder.procedureProgress}
      </StatusItem>
      <StatusItem label="Recording Status">{recording ? "Recording" : "Idle"}</StatusItem>
      <StatusItem label="Frame Rate">{fps} fps</StatusItem>
      <StatusItem label="Latency">
        {placeholder.latencyMs === null ? "—" : `${placeholder.latencyMs} ms`}
      </StatusItem>
    </div>
  );
}

export default StatusBar;
