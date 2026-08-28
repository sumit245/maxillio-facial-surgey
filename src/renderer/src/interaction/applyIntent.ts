import { useAppStore } from "../store/appStore";
import { TOOLS } from "../data/tools";
import { toolEquippedMessage } from "../scene/toolAction";
import type { Intent } from "./types";

/**
 * Performs the real action an Intent maps to.
 *
 * Extracted so the two activation paths — a confirmed pinch
 * (useIntentDispatcher) and a dwell (useDwellActivation) — converge on one
 * implementation instead of drifting apart. Deliberately contains ONLY
 * action application: proxy-ownership arbitration and latency/lifecycle
 * bookkeeping stay with the dispatcher, since they're specific to the
 * gesture path.
 *
 * Everything is read imperatively via getState(), so this is callable from
 * a timeout callback as easily as from an effect body.
 */
export function applyIntent(intent: Intent): void {
  const state = useAppStore.getState();

  if (intent.name === "reset-camera") {
    state.cameraApi?.reset();
    // The patient can be rotated and moved by hand, so a camera-only reset
    // would leave a badly-posed patient unrecoverable. palm_toward_camera is
    // the single universal escape hatch — it has to restore both.
    state.resetPatientTransform();
    return;
  }

  if (intent.name === "select-tool" && intent.payload?.toolId) {
    const toolId = intent.payload.toolId;
    state.selectTool(toolId);
    const tool = TOOLS.find((t) => t.id === toolId);
    if (tool) state.pushNotification(toolEquippedMessage(tool), "success");
    return;
  }

  if (intent.name === "select-tool-category" && intent.payload?.categoryId) {
    state.setActiveToolCategory(intent.payload.categoryId);
    return;
  }

  if (intent.name === "activate-toolbar-action" && intent.payload?.actionId) {
    state.toolbarActions[intent.payload.actionId]?.();
  }
}
