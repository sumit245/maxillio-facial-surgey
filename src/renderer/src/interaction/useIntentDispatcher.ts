import { useEffect } from "react";
import { resolveIntent } from "./resolveIntent";
import { useAppStore } from "../store/appStore";
import { TOOLS } from "../data/tools";
import { toolEquippedMessage } from "../scene/toolAction";
import type { GestureEvent, Hand } from "../gesture/types";
import type { InteractionContext } from "./types";

/**
 * Resolves each hand's gesture+context into an Intent independently, then
 * dispatches it to the real action it maps to. Only acts on the single
 * frame a gesture transitions to "confirmed" (not on every subsequent
 * "held" frame) so e.g. holding a pinch doesn't re-select the same tool
 * every tick. reset-camera/select-tool/activate-toolbar-action need no
 * arbitration between hands — either can trigger them independently.
 * activate-toolbar-action just looks up and calls whatever GlobalActions.tsx
 * registered for that button id in appStore.toolbarActions (the same
 * imperative-bridge pattern already used for cameraApi) — a hand pinching
 * a hovered toolbar button does exactly what a real click would.
 *
 * spawn-or-move-tool-proxy is the one intent needing arbitration:
 * interaction-model.md §15 guarantees only one active tool globally, so
 * only one hand can own the shared proxy at a time. Right pre-empts left
 * (§29's role split — Right Hand: instrument manipulation). A hand that
 * tries to spawn the proxy while the other hand already owns it is simply
 * not granted it here — P9 wires that suppressed gesture into an off-hand
 * retraction signal instead. Ownership releases only when the OWNING
 * hand's gesture goes idle, so the non-owning hand's flicker never
 * spuriously drops the proxy (the bug the old single-hand code would have
 * had if ported naively).
 */
export function useIntentDispatcher(enabled: boolean) {
  const leftGesture = useAppStore((state) => state.hands.left.activeGesture);
  const rightGesture = useAppStore((state) => state.hands.right.activeGesture);
  const leftContext = useAppStore((state) => state.hands.left.interactionContext);
  const rightContext = useAppStore((state) => state.hands.right.interactionContext);
  const setActiveIntent = useAppStore((state) => state.setActiveIntent);
  const setActiveGesture = useAppStore((state) => state.setActiveGesture);
  const cameraApi = useAppStore((state) => state.cameraApi);
  const selectTool = useAppStore((state) => state.selectTool);
  const pushNotification = useAppStore((state) => state.pushNotification);
  const setToolProxyActive = useAppStore((state) => state.setToolProxyActive);
  const setToolProxyOwnerHand = useAppStore((state) => state.setToolProxyOwnerHand);
  const setLatencyMs = useAppStore((state) => state.setLatencyMs);

  useEffect(() => {
    const dispatchForHand = (
      hand: Hand,
      activeGesture: GestureEvent | null,
      interactionContext: InteractionContext,
    ) => {
      if (!enabled || !activeGesture) {
        setActiveIntent(hand, null);
        // Only release the shared proxy if THIS hand is the one that owns
        // it — the other hand's ownership must survive this hand going idle.
        if (useAppStore.getState().toolProxyOwnerHand === hand) {
          setToolProxyOwnerHand(null);
          setToolProxyActive(false);
        }
        return;
      }
      if (activeGesture.state !== "confirmed") return;

      const intent = resolveIntent(activeGesture, interactionContext);
      if (!intent) {
        setActiveIntent(hand, null);
        return;
      }

      if (intent.name === "reset-camera") {
        cameraApi?.reset();
      } else if (intent.name === "select-tool" && intent.payload?.toolId) {
        const toolId = intent.payload.toolId;
        selectTool(toolId);
        const tool = TOOLS.find((t) => t.id === toolId);
        if (tool) pushNotification(toolEquippedMessage(tool), "success");
      } else if (intent.name === "spawn-or-move-tool-proxy") {
        const currentOwner = useAppStore.getState().toolProxyOwnerHand;
        if (currentOwner === null || currentOwner === hand || hand === "right") {
          setToolProxyOwnerHand(hand);
          setToolProxyActive(true);
        }
        // else: left tries to spawn while right already owns it — no-op,
        // left's gesture is still marked "executed" below (it resolved
        // cleanly, it just lost the arbitration) so it doesn't retry every
        // frame it stays held.
      } else if (intent.name === "activate-toolbar-action" && intent.payload?.actionId) {
        useAppStore.getState().toolbarActions[intent.payload.actionId]?.();
      }

      // Read imperatively rather than via a reactive selector — that field
      // changes on every hand-tracking frame (useHandTracking.ts), and
      // subscribing to it here would re-run this whole effect every frame
      // for no reason, the same reference-churn mistake fixed in O2.
      const lastDetection = useAppStore.getState().hands[hand].lastDetectionTimestamp;
      setLatencyMs(lastDetection === null ? null : Math.round(performance.now() - lastDetection));

      setActiveIntent(hand, { ...intent, status: "dispatched" });
      setActiveGesture(hand, { ...activeGesture, state: "executed" });
    };

    dispatchForHand("left", leftGesture, leftContext);
    dispatchForHand("right", rightGesture, rightContext);
  }, [
    enabled,
    leftGesture,
    rightGesture,
    leftContext,
    rightContext,
    setActiveIntent,
    setActiveGesture,
    cameraApi,
    selectTool,
    pushNotification,
    setToolProxyActive,
    setToolProxyOwnerHand,
    setLatencyMs,
  ]);
}
