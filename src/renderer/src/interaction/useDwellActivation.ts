import { useEffect, useRef } from "react";
import { useAppStore } from "../store/appStore";
import { applyIntent } from "./applyIntent";
import { dwellTargetKey, resolveDwellIntent } from "./resolveIntent";
import type { Hand } from "../gesture/types";

/** How long a hand must rest on a target before it activates. */
const DWELL_MS = 700;
/** Slide further than this from where the dwell began and it's browsing,
 *  not choosing — cancel. Sized above the smoothed cursor's residual
 *  jitter but below a typical tool card. */
const DWELL_MAX_DRIFT_PX = 40;
/** After firing, ignore dwells briefly so drifting onto a neighbouring card
 *  doesn't immediately trigger a second activation. */
const DWELL_COOLDOWN_MS = 400;

/**
 * Hover-and-hold activation, alongside pinch.
 *
 * Deliberately timer-driven rather than per-frame. The effect is keyed on
 * the dwell *target key*, and because setInteractionContext is
 * equality-guarded (appStore), that key is referentially stable for as long
 * as the hand stays on one target — so this arms once per target change,
 * not 60x/sec. Nothing about dwell progress is written to the store while
 * the timer runs; the visual ring is a pure CSS animation
 * (HandCursorOverlay), so a filling ring costs zero renders.
 *
 * Interplay with pinch: if a gesture confirms mid-dwell, both paths would
 * otherwise fire the same action. The timer is cancelled on a live gesture,
 * checking both "confirmed" and "executed" so it doesn't matter whether the
 * dispatcher has already rewritten the state this frame.
 */
export function useDwellActivation(enabled: boolean): void {
  const leftContext = useAppStore((state) => state.hands.left.interactionContext);
  const rightContext = useAppStore((state) => state.hands.right.interactionContext);
  const setDwellTarget = useAppStore((state) => state.setDwellTarget);

  const leftKey = dwellTargetKey(leftContext);
  const rightKey = dwellTargetKey(rightContext);

  // Last key each hand actually fired on. Latched so continuing to rest on a
  // target after activation doesn't re-trigger it; cleared when the key
  // changes.
  const firedKey = useRef<Record<Hand, string | null>>({ left: null, right: null });
  const lastFiredAt = useRef(0);

  useEffect(() => {
    if (!enabled) {
      setDwellTarget(null);
      return;
    }

    const armed: Array<{ hand: Hand; key: string }> = [];
    if (leftKey) armed.push({ hand: "left", key: leftKey });
    if (rightKey) armed.push({ hand: "right", key: rightKey });

    // Clear the fire-latch for any hand that has left its target.
    for (const hand of ["left", "right"] as const) {
      const key = hand === "left" ? leftKey : rightKey;
      if (firedKey.current[hand] !== null && firedKey.current[hand] !== key) {
        firedKey.current[hand] = null;
      }
    }

    // Right wins when both hands rest on something, matching the existing
    // right-preferred convention in the tool palette and toolbar hover.
    const active = armed.find((entry) => entry.hand === "right") ?? armed[0];
    if (!active || firedKey.current[active.hand] === active.key) {
      setDwellTarget(null);
      return;
    }

    const startedAt = Date.now();
    const origin = useAppStore.getState().hands[active.hand].screenPoint;
    setDwellTarget({ hand: active.hand, key: active.key, startedAt });

    const timer = window.setTimeout(() => {
      const state = useAppStore.getState();
      const context = state.hands[active.hand].interactionContext;

      // Re-validate everything at fire time rather than trusting the arming
      // conditions — 700ms is long enough for all of it to have changed.
      if (dwellTargetKey(context) !== active.key) return;
      if (Date.now() - lastFiredAt.current < DWELL_COOLDOWN_MS) return;

      const gesture = state.hands[active.hand].activeGesture;
      if (gesture?.state === "confirmed" || gesture?.state === "executed") return;

      const current = state.hands[active.hand].screenPoint;
      if (origin && current && Math.hypot(current.x - origin.x, current.y - origin.y) > DWELL_MAX_DRIFT_PX) {
        return;
      }

      const intent = resolveDwellIntent(context, gesture?.confidence ?? 1);
      if (!intent) return;

      applyIntent(intent);
      firedKey.current[active.hand] = active.key;
      lastFiredAt.current = Date.now();
      state.setActiveIntent(active.hand, { ...intent, status: "dispatched" });
      state.setDwellTarget(null);
    }, DWELL_MS);

    return () => window.clearTimeout(timer);
  }, [enabled, leftKey, rightKey, setDwellTarget]);
}

export { DWELL_MS };
