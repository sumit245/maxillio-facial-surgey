import { useEffect } from "react";
import { resolveIntent } from "./resolveIntent";
import { applyIntent } from "./applyIntent";
import { useAppStore } from "../store/appStore";
import type { GestureEvent, Hand } from "../gesture/types";
import type { InteractionContext } from "./types";

/**
 * Resolves each hand's gesture+context into an Intent independently, then
 * dispatches it to the real action it maps to (applyIntent, shared with the
 * dwell path). Only acts on the single frame a gesture transitions to
 * "confirmed" (not on every subsequent "held" frame) so e.g. holding a pinch
 * doesn't re-select the same tool every tick. None of the remaining intents
 * need arbitration between hands — either hand can trigger any of them.
 *
 * Tool-proxy ownership is deliberately NOT handled here any more. It used to
 * be granted by a confirmed gesture and released when that gesture went
 * idle, which made the instrument appear only while pinching. It's now
 * derived per frame from where each hand is, in
 * HandToolProjector/resolveProxyOwner, so the instrument tracks the hand
 * continuously.
 */
export function useIntentDispatcher(enabled: boolean) {
  const leftGesture = useAppStore((state) => state.hands.left.activeGesture);
  const rightGesture = useAppStore((state) => state.hands.right.activeGesture);
  const leftContext = useAppStore((state) => state.hands.left.interactionContext);
  const rightContext = useAppStore((state) => state.hands.right.interactionContext);
  const setActiveIntent = useAppStore((state) => state.setActiveIntent);
  const setActiveGesture = useAppStore((state) => state.setActiveGesture);
  const setLatencyMs = useAppStore((state) => state.setLatencyMs);

  useEffect(() => {
    const dispatchForHand = (
      hand: Hand,
      activeGesture: GestureEvent | null,
      interactionContext: InteractionContext,
    ) => {
      if (!enabled || !activeGesture) {
        setActiveIntent(hand, null);
        return;
      }
      if (activeGesture.state !== "confirmed") return;

      const intent = resolveIntent(activeGesture, interactionContext);
      if (!intent) {
        setActiveIntent(hand, null);
        return;
      }

      applyIntent(intent);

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
    setLatencyMs,
  ]);
}
