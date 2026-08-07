import { useEffect } from "react";
import { resolveIntent } from "./resolveIntent";
import { useAppStore } from "../store/appStore";

/**
 * Resolves the current gesture+context into an Intent and stores it.
 * Dispatching the intent to real actions (cameraApi, selectTool, the tool
 * proxy) is added on top of this same resolution step in a later change —
 * this hook already runs on every confirmed gesture so wiring in the
 * actual side effects there is additive, not a rewrite.
 */
export function useIntentDispatcher(enabled: boolean) {
  const activeGesture = useAppStore((state) => state.activeGesture);
  const interactionContext = useAppStore((state) => state.interactionContext);
  const setActiveIntent = useAppStore((state) => state.setActiveIntent);

  useEffect(() => {
    if (!enabled || !activeGesture) {
      setActiveIntent(null);
      return;
    }
    setActiveIntent(resolveIntent(activeGesture, interactionContext));
  }, [enabled, activeGesture, interactionContext, setActiveIntent]);
}
