import { useEffect } from "react";
import { resolveIntent } from "./resolveIntent";
import { useAppStore } from "../store/appStore";
import { TOOLS } from "../data/tools";

/**
 * Resolves the current gesture+context into an Intent, then dispatches it
 * to the real action it maps to. Only acts on the single frame a gesture
 * transitions to "confirmed" (not on every subsequent "held" frame) so
 * e.g. holding a pinch doesn't re-select the same tool every tick.
 * spawn-or-move-tool-proxy isn't dispatched yet — its scene-side consumer
 * doesn't exist until the next change.
 */
export function useIntentDispatcher(enabled: boolean) {
  const activeGesture = useAppStore((state) => state.activeGesture);
  const interactionContext = useAppStore((state) => state.interactionContext);
  const setActiveIntent = useAppStore((state) => state.setActiveIntent);
  const setActiveGesture = useAppStore((state) => state.setActiveGesture);
  const cameraApi = useAppStore((state) => state.cameraApi);
  const selectTool = useAppStore((state) => state.selectTool);
  const pushNotification = useAppStore((state) => state.pushNotification);

  useEffect(() => {
    if (!enabled || !activeGesture) {
      setActiveIntent(null);
      return;
    }
    if (activeGesture.state !== "confirmed") return;

    const intent = resolveIntent(activeGesture, interactionContext);
    if (!intent) {
      setActiveIntent(null);
      return;
    }

    if (intent.name === "reset-camera") {
      cameraApi?.reset();
    } else if (intent.name === "select-tool" && intent.payload?.toolId) {
      const toolId = intent.payload.toolId;
      selectTool(toolId);
      const tool = TOOLS.find((t) => t.id === toolId);
      if (tool) pushNotification(`Tool Selected: ${tool.name}`, "success");
    }

    setActiveIntent({ ...intent, status: "dispatched" });
    setActiveGesture({ ...activeGesture, state: "executed" });
  }, [
    enabled,
    activeGesture,
    interactionContext,
    setActiveIntent,
    setActiveGesture,
    cameraApi,
    selectTool,
    pushNotification,
  ]);
}
