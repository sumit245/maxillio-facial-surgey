import { Undo2, Redo2, ZoomIn, RotateCw, RefreshCw, Camera, Video, HelpCircle } from "lucide-react";
import { useAppStore } from "../../store/appStore";
import type { SessionState, SessionToolMark } from "../../../../shared/session";
import styles from "./context-toolbar.module.css";

interface GlobalActionsProps {
  helpOpen: boolean;
  onToggleHelp: () => void;
}

/**
 * Global toolbar actions (ui-guidelines.md §3 Window 3 examples /
 * requirement.md FR-005). Icon-only buttons — Window 3 is confined to the
 * left column's width by the layout spec, too narrow for 8 labeled
 * buttons, so labels move to `title` tooltips instead of being hidden.
 * Zoom/Rotate/Reset Camera are genuinely wired to CameraRig via
 * appStore.cameraApi. Record toggles real store state. Save Snapshot
 * writes a real session file (O6) — no native picker, no separate "Load"
 * button, per this project's app-managed-location decision; loading
 * happens automatically on the next launch (useSessionPersistence).
 * Undo/Redo are still inert — no command history exists yet.
 */
function GlobalActions({ helpOpen, onToggleHelp }: GlobalActionsProps) {
  const cameraApi = useAppStore((state) => state.cameraApi);
  const recording = useAppStore((state) => state.recording);
  const toggleRecording = useAppStore((state) => state.toggleRecording);
  const pushNotification = useAppStore((state) => state.pushNotification);

  const onSaveSnapshot = async () => {
    // window.api only exists inside a real Electron renderer — see
    // useSessionPersistence.ts's matching guard.
    if (!window.api?.session) {
      pushNotification("Failed to save session: not running inside Electron", "error");
      return;
    }
    const state = useAppStore.getState();
    const camera = state.cameraApi?.getTransform();
    if (!camera) {
      pushNotification("Failed to save session: camera not ready", "error");
      return;
    }
    const toolMarks: SessionToolMark[] = state.toolMarks.map((mark) => ({ ...mark }));
    const session: SessionState = {
      sessionId: state.sessionId,
      createdAt: state.sessionCreatedAt,
      savedAt: Date.now(),
      selectedToolId: state.selectedToolId,
      precisionMode: state.precisionMode,
      recording: state.recording,
      camera,
      toolMarks,
    };
    try {
      await window.api.session.save(session);
      pushNotification("Session saved", "success");
    } catch {
      pushNotification("Failed to save session", "error");
    }
  };

  return (
    <div className={styles.globalActions}>
      <button type="button" className={styles.button} title="Undo" onClick={() => {}}>
        <Undo2 size={16} strokeWidth={1.75} />
      </button>
      <button type="button" className={styles.button} title="Redo" onClick={() => {}}>
        <Redo2 size={16} strokeWidth={1.75} />
      </button>
      <button type="button" className={styles.button} title="Zoom" onClick={() => cameraApi?.zoomStep()}>
        <ZoomIn size={16} strokeWidth={1.75} />
      </button>
      <button type="button" className={styles.button} title="Rotate" onClick={() => cameraApi?.rotateStep()}>
        <RotateCw size={16} strokeWidth={1.75} />
      </button>
      <button type="button" className={styles.button} title="Reset Camera" onClick={() => cameraApi?.reset()}>
        <RefreshCw size={16} strokeWidth={1.75} />
      </button>
      <button type="button" className={styles.button} title="Save Snapshot" onClick={onSaveSnapshot}>
        <Camera size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={`${styles.button} ${recording ? styles.buttonActive : ""}`}
        title={recording ? "Recording… (click to stop)" : "Record Session"}
        onClick={toggleRecording}
      >
        <Video size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={`${styles.button} ${helpOpen ? styles.buttonActive : ""}`}
        title="Help"
        onClick={onToggleHelp}
      >
        <HelpCircle size={16} strokeWidth={1.75} />
      </button>
    </div>
  );
}

export default GlobalActions;
