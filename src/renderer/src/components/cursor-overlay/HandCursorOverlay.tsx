import { useAppStore } from "../../store/appStore";
import type { GestureEvent } from "../../gesture/types";
import styles from "./cursor-overlay.module.css";

function isActive(gesture: GestureEvent | null): boolean {
  return gesture?.state === "held" || gesture?.state === "confirmed";
}

/**
 * Globally-visible hand cursor(s), mounted in App.tsx above everything
 * (AppShell's four windows + NotificationStack) — previously the hand's
 * screen position (handScreenPoint, computed continuously in
 * useInteractionContext.ts) drove invisible hit-testing only, with no
 * visual trace of where either hand was actually pointing outside
 * Window 1's own skeleton overlay. Reads hands.left/right.screenPoint
 * directly — already viewport CSS-px coordinates, no translation needed.
 * A filled dot means that hand's gesture is held/confirmed (a "click"
 * affordance); an outline ring means it's merely present/idle.
 */
function HandCursorOverlay() {
  const leftPoint = useAppStore((state) => state.hands.left.screenPoint);
  const rightPoint = useAppStore((state) => state.hands.right.screenPoint);
  const leftGesture = useAppStore((state) => state.hands.left.activeGesture);
  const rightGesture = useAppStore((state) => state.hands.right.activeGesture);

  return (
    <div className={styles.overlay}>
      {leftPoint ? (
        <div
          className={`${styles.cursor} ${styles.cursorLeft} ${isActive(leftGesture) ? styles.cursorFilled : ""}`}
          style={{ left: leftPoint.x, top: leftPoint.y }}
        />
      ) : null}
      {rightPoint ? (
        <div
          className={`${styles.cursor} ${styles.cursorRight} ${isActive(rightGesture) ? styles.cursorFilled : ""}`}
          style={{ left: rightPoint.x, top: rightPoint.y }}
        />
      ) : null}
    </div>
  );
}

export default HandCursorOverlay;
