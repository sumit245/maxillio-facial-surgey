import { useAppStore } from "../../store/appStore";
import { DWELL_MS } from "../../interaction/useDwellActivation";
import type { GestureEvent, Hand } from "../../gesture/types";
import styles from "./cursor-overlay.module.css";

function isActive(gesture: GestureEvent | null): boolean {
  return gesture?.state === "held" || gesture?.state === "confirmed";
}

interface HandCursorProps {
  hand: Hand;
  point: { x: number; y: number };
  gesture: GestureEvent | null;
  dwellKey: string | null;
}

/**
 * One hand's cursor, plus its dwell ring when that hand is resting on a
 * target.
 *
 * The ring is a pure CSS animation rather than a JS-driven progress value:
 * remounting it via `key` restarts the animation from zero, so a filling
 * ring costs zero renders and no per-frame store writes. That's why
 * useDwellActivation stores only {hand, key, startedAt} and never a
 * progress number.
 */
function HandCursor({ hand, point, gesture, dwellKey }: HandCursorProps) {
  const sideClass = hand === "left" ? styles.cursorLeft : styles.cursorRight;
  const className = [styles.cursor, sideClass, isActive(gesture) ? styles.cursorFilled : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className} style={{ transform: `translate3d(${point.x}px, ${point.y}px, 0)` }}>
      {dwellKey ? (
        <span
          key={dwellKey}
          className={styles.dwellRing}
          style={{ animationDuration: `${DWELL_MS}ms` }}
        />
      ) : null}
    </div>
  );
}

/**
 * Globally-visible hand cursor(s), mounted in App.tsx above everything
 * (AppShell's four windows + NotificationStack). Reads
 * hands.left/right.screenPoint directly — viewport CSS-px coordinates from
 * useHandScreenPoints, which now span the whole window rather than just the
 * camera panel, so these cursors are the primary pointer for the entire UI.
 *
 * A filled dot means that hand's gesture is held/confirmed (a "click"
 * affordance); an outline ring means it's merely present/idle; a sweeping
 * arc means a dwell activation is counting down.
 *
 * Positioned with `transform: translate3d` rather than `left`/`top`: the
 * cursor moves every camera frame, and transform is GPU-composited whereas
 * left/top forces a layout pass per frame.
 */
function HandCursorOverlay() {
  const leftPoint = useAppStore((state) => state.hands.left.screenPoint);
  const rightPoint = useAppStore((state) => state.hands.right.screenPoint);
  const leftGesture = useAppStore((state) => state.hands.left.activeGesture);
  const rightGesture = useAppStore((state) => state.hands.right.activeGesture);
  const dwellTarget = useAppStore((state) => state.dwellTarget);

  const dwellKeyFor = (hand: Hand) =>
    dwellTarget && dwellTarget.hand === hand ? `${dwellTarget.key}:${dwellTarget.startedAt}` : null;

  return (
    <div className={styles.overlay}>
      {leftPoint ? (
        <HandCursor hand="left" point={leftPoint} gesture={leftGesture} dwellKey={dwellKeyFor("left")} />
      ) : null}
      {rightPoint ? (
        <HandCursor hand="right" point={rightPoint} gesture={rightGesture} dwellKey={dwellKeyFor("right")} />
      ) : null}
    </div>
  );
}

export default HandCursorOverlay;
