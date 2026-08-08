import { useEffect } from "react";
import { resolveIntent } from "./resolveIntent";
import { useAppStore } from "../store/appStore";
import { TOOLS } from "../data/tools";

/**
 * Resolves the current gesture+context into an Intent, then dispatches it
 * to the real action it maps to. Only acts on the single frame a gesture
 * transitions to "confirmed" (not on every subsequent "held" frame) so
 * e.g. holding a pinch doesn't re-select the same tool every tick.
 * spawn-or-move-tool-proxy just flips a boolean gate — the actual
 * per-frame following/collision logic lives in HandToolProjector.tsx
 * (mounted in the Window 4 scene), driven by handScreenPoint which
 * updates continuously regardless of gesture lifecycle state.
 */
export function useIntentDispatcher(enabled: boolean) {
  const activeGesture = useAppStore((state) => state.activeGesture);
  const interactionContext = useAppStore((state) => state.interactionContext);
  const setActiveIntent = useAppStore((state) => state.setActiveIntent);
  const setActiveGesture = useAppStore((state) => state.setActiveGesture);
  const cameraApi = useAppStore((state) => state.cameraApi);
  const selectTool = useAppStore((state) => state.selectTool);
  const pushNotification = useAppStore((state) => state.pushNotification);
  const setToolProxyActive = useAppStore((state) => state.setToolProxyActive);
  const setLatencyMs = useAppStore((state) => state.setLatencyMs);

  useEffect(() => {
    if (!enabled || !activeGesture) {
      setActiveIntent(null);
      setToolProxyActive(false);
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
    } else if (intent.name === "spawn-or-move-tool-proxy") {
      setToolProxyActive(true);
    }

    // Read imperatively rather than via a reactive selector — that field
    // changes on every hand-tracking frame (useHandTracking.ts), and
    // subscribing to it here would re-run this whole effect every frame
    // for no reason, the same reference-churn mistake fixed in O2.
    const lastDetection = useAppStore.getState().lastHandDetectionTimestamp;
    setLatencyMs(lastDetection === null ? null : Math.round(performance.now() - lastDetection));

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
    setToolProxyActive,
    setLatencyMs,
  ]);
}
