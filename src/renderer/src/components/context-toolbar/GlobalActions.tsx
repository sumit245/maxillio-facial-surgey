import { Undo2, Redo2, ZoomIn, RotateCw, RefreshCw, Camera, Video, HelpCircle } from "lucide-react";
import { useAppStore } from "../../store/appStore";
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
 * appStore.cameraApi. Record toggles real store state. Undo/Redo/Save
 * Snapshot are present and clickable but inert — there's no command
 * history or file system write to hook them to yet.
 */
function GlobalActions({ helpOpen, onToggleHelp }: GlobalActionsProps) {
  const cameraApi = useAppStore((state) => state.cameraApi);
  const recording = useAppStore((state) => state.recording);
  const toggleRecording = useAppStore((state) => state.toggleRecording);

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
      <button type="button" className={styles.button} title="Save Snapshot" onClick={() => {}}>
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
