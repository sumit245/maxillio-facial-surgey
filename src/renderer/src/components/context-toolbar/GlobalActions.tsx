import { useCallback, useEffect } from "react";
import { Undo2, Redo2, ZoomIn, RotateCw, RefreshCw, Camera, Video, BookOpen, Stethoscope, HelpCircle } from "lucide-react";
import { useAppStore } from "../../store/appStore";
import type { ToolbarActionId } from "../../interaction/types";
import type { SessionState, SessionToolMark } from "../../../../shared/session";
import styles from "./context-toolbar.module.css";

interface GlobalActionsProps {
  helpOpen: boolean;
  onToggleHelp: () => void;
}

/**
 * Global toolbar actions (ui-guidelines.md §3 Window 3 examples /
 * requirement.md FR-005). Icon-only buttons — Window 3 is confined to the
 * left column's width by the layout spec, too narrow for 9 labeled
 * buttons, so labels move to `title` tooltips instead of being hidden.
 * Zoom/Rotate/Reset Camera are genuinely wired to CameraRig via
 * appStore.cameraApi. Record toggles real store state. Save Snapshot
 * writes a real session file (O6) — no native picker, no separate "Load"
 * button, per this project's app-managed-location decision; loading
 * happens automatically on the next launch (useSessionPersistence).
 * Anatomy Reference toggles Window 4's read-only atlas overlay
 * (AnatomyReferencePanel.tsx). Undo/Redo are still inert — no command
 * history exists yet.
 *
 * Each button also has a data-toolbar-action-id, hit-tested by
 * useInteractionContext.ts the same way Window 2's tool cards are
 * (data-tool-card-id) — a hand pinching a hovered button dispatches
 * "activate-toolbar-action" (useIntentDispatcher.ts), which calls
 * whatever this component registered for that id below, so pinch and
 * real click always do exactly the same thing.
 */
function GlobalActions({ helpOpen, onToggleHelp }: GlobalActionsProps) {
  const cameraApi = useAppStore((state) => state.cameraApi);
  const recording = useAppStore((state) => state.recording);
  const referencePanelOpen = useAppStore((state) => state.referencePanelOpen);
  const toggleReferencePanel = useAppStore((state) => state.toggleReferencePanel);
  const treatmentPanelOpen = useAppStore((state) => state.treatmentPanelOpen);
  const toggleTreatmentPanel = useAppStore((state) => state.toggleTreatmentPanel);
  const toggleRecording = useAppStore((state) => state.toggleRecording);
  const pushNotification = useAppStore((state) => state.pushNotification);
  const registerToolbarAction = useAppStore((state) => state.registerToolbarAction);
  const leftContext = useAppStore((state) => state.hands.left.interactionContext);
  const rightContext = useAppStore((state) => state.hands.right.interactionContext);

  const hoveredActionId =
    (rightContext.kind === "toolbar-interaction" ? rightContext.hoveredActionId : null) ??
    (leftContext.kind === "toolbar-interaction" ? leftContext.hoveredActionId : null);

  /** Resets the camera AND the patient's hand-driven placement. The patient
   *  can now be rotated and moved by gesture, so a camera-only reset would
   *  leave a badly-posed patient with no way back. Mirrors applyIntent's
   *  reset-camera branch, which serves the palm_toward_camera gesture. */
  const resetView = useCallback(() => {
    const state = useAppStore.getState();
    state.cameraApi?.reset();
    state.resetPatientTransform();
  }, []);

  const onSaveSnapshot = useCallback(async () => {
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
      patientTransform: state.patientTransform,
    };
    try {
      await window.api.session.save(session);
      pushNotification("Session saved", "success");
    } catch {
      pushNotification("Failed to save session", "error");
    }
  }, [pushNotification]);

  useEffect(() => {
    registerToolbarAction("undo", () => {});
    registerToolbarAction("redo", () => {});
    registerToolbarAction("zoom", () => useAppStore.getState().cameraApi?.zoomStep());
    registerToolbarAction("rotate", () => useAppStore.getState().cameraApi?.rotateStep());
    registerToolbarAction("reset-camera", resetView);
    registerToolbarAction("save-snapshot", onSaveSnapshot);
    registerToolbarAction("record", () => useAppStore.getState().toggleRecording());
    registerToolbarAction("anatomy-reference", () => useAppStore.getState().toggleReferencePanel());
    registerToolbarAction("treatment-recommendation", () => useAppStore.getState().toggleTreatmentPanel());
    registerToolbarAction("help", onToggleHelp);
  }, [registerToolbarAction, onSaveSnapshot, onToggleHelp, resetView]);

  const buttonClassName = (id: ToolbarActionId, active?: boolean) =>
    [styles.button, active ? styles.buttonActive : "", !active && hoveredActionId === id ? styles.buttonHovered : ""]
      .filter(Boolean)
      .join(" ");

  return (
    <div className={styles.globalActions} data-window="context-toolbar">
      <button
        type="button"
        className={buttonClassName("undo")}
        title="Undo"
        data-toolbar-action-id="undo"
        onClick={() => {}}
      >
        <Undo2 size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={buttonClassName("redo")}
        title="Redo"
        data-toolbar-action-id="redo"
        onClick={() => {}}
      >
        <Redo2 size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={buttonClassName("zoom")}
        title="Zoom"
        data-toolbar-action-id="zoom"
        onClick={() => cameraApi?.zoomStep()}
      >
        <ZoomIn size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={buttonClassName("rotate")}
        title="Rotate"
        data-toolbar-action-id="rotate"
        onClick={() => cameraApi?.rotateStep()}
      >
        <RotateCw size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={buttonClassName("reset-camera")}
        title="Reset Camera"
        data-toolbar-action-id="reset-camera"
        onClick={resetView}
      >
        <RefreshCw size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={buttonClassName("save-snapshot")}
        title="Save Snapshot"
        data-toolbar-action-id="save-snapshot"
        onClick={onSaveSnapshot}
      >
        <Camera size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={buttonClassName("record", recording)}
        title={recording ? "Recording… (click to stop)" : "Record Session"}
        data-toolbar-action-id="record"
        onClick={toggleRecording}
      >
        <Video size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={buttonClassName("anatomy-reference", referencePanelOpen)}
        title={referencePanelOpen ? "Close Anatomy Reference" : "Anatomy Reference"}
        data-toolbar-action-id="anatomy-reference"
        onClick={toggleReferencePanel}
      >
        <BookOpen size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={buttonClassName("treatment-recommendation", treatmentPanelOpen)}
        title={treatmentPanelOpen ? "Close Treatment Recommendation" : "Treatment Recommendation"}
        data-toolbar-action-id="treatment-recommendation"
        onClick={toggleTreatmentPanel}
      >
        <Stethoscope size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={buttonClassName("help", helpOpen)}
        title="Help"
        data-toolbar-action-id="help"
        onClick={onToggleHelp}
      >
        <HelpCircle size={16} strokeWidth={1.75} />
      </button>
    </div>
  );
}

export default GlobalActions;
