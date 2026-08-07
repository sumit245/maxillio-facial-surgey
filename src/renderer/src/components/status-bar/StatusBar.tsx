import { useAppStore } from "../../store/appStore";
import { TOOLS } from "../../data/tools";
import { GESTURE_LABEL } from "../../gesture/types";
import type { PrecisionLevel } from "../../types/status";
import StatusItem from "./StatusItem";
import styles from "./status-bar.module.css";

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
 * Progress, Recording Status, Frame Rate, Latency. Frame Rate/Camera/
 * Selected Tool/Recording Status/Precision Mode/Tracking/Gesture are live;
 * Procedure Progress/Latency remain placeholders until the simulation
 * modules exist.
 */
function StatusBar() {
  const placeholder = useAppStore((state) => state.placeholderStatus);
  const cameraStatus = useAppStore((state) => state.cameraStatus);
  const selectedToolId = useAppStore((state) => state.selectedToolId);
  const precisionMode = useAppStore((state) => state.precisionMode);
  const setPrecisionMode = useAppStore((state) => state.setPrecisionMode);
  const recording = useAppStore((state) => state.recording);
  const fps = useAppStore((state) => state.fps);
  const handLandmarks = useAppStore((state) => state.handLandmarks);
  const activeGesture = useAppStore((state) => state.activeGesture);

  const selectedTool = TOOLS.find((tool) => tool.id === selectedToolId);
  const trackingLabel = handLandmarks ? "Tracking" : "No hand detected";
  const gestureLabel = activeGesture ? GESTURE_LABEL[activeGesture.name] : "—";

  const cyclePrecision = () => {
    const nextIndex = (PRECISION_CYCLE.indexOf(precisionMode) + 1) % PRECISION_CYCLE.length;
    setPrecisionMode(PRECISION_CYCLE[nextIndex]);
  };

  return (
    <div className={styles.bar}>
      <StatusItem label="Tracking">{trackingLabel}</StatusItem>
      <StatusItem label="Gesture">{gestureLabel}</StatusItem>
      <StatusItem label="Camera">{CAMERA_LABEL[cameraStatus]}</StatusItem>
      <StatusItem label="Selected Tool">{selectedTool ? selectedTool.name : "None"}</StatusItem>
      <StatusItem label="Precision Mode">
        <button type="button" className={styles.precisionButton} onClick={cyclePrecision}>
          {PRECISION_LABEL[precisionMode]}
        </button>
      </StatusItem>
      <StatusItem label="Procedure Progress" muted>
        {placeholder.procedureProgress}
      </StatusItem>
      <StatusItem label="Recording Status">{recording ? "Recording" : "Idle"}</StatusItem>
      <StatusItem label="Frame Rate">{fps} fps</StatusItem>
      <StatusItem label="Latency" muted>
        {placeholder.latencyMs === null ? "—" : `${placeholder.latencyMs} ms`}
      </StatusItem>
    </div>
  );
}

export default StatusBar;
