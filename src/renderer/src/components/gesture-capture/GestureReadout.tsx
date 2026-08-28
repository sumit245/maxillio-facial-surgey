import { useAppStore } from "../../store/appStore";
import { GESTURE_LABEL } from "../../gesture/types";
import type { GestureName } from "../../gesture/types";
import styles from "./gesture-capture.module.css";

/**
 * Confidence / gesture / tracking / frame-rate readout in the layout slots
 * ui-guidelines.md §14/§18 describe. Tracking, Confidence, and Active
 * Gesture are all real now (from MediaPipe hand detection + the
 * classifier/lifecycle tracker), shown per hand side by side (L/R columns
 * of the existing 2-column grid — no new CSS needed, items just flow
 * row-by-row across the two columns). Frame rate is genuinely live from
 * Window 4's render loop and stays a single shared value, not per-hand.
 *
 * Every selector below returns a primitive rather than a `hands.left/right`
 * slot object. patchHandSlot (appStore.ts) allocates a fresh slot object on
 * every landmark write — i.e. 60x/sec — so subscribing to the slot itself
 * re-rendered this whole readout every camera frame. Confidence is rounded
 * *inside* the selector to the same integer percent that gets displayed, so
 * sub-percent jitter doesn't cause a render either.
 */
function GestureReadout() {
  const fps = useAppStore((state) => state.fps);
  const leftTracking = useAppStore((state) => state.hands.left.landmarks !== null);
  const rightTracking = useAppStore((state) => state.hands.right.landmarks !== null);
  const leftGesture = useAppStore((state) => state.hands.left.activeGesture?.name ?? null);
  const rightGesture = useAppStore((state) => state.hands.right.activeGesture?.name ?? null);
  const leftConfidence = useAppStore((state) =>
    state.hands.left.detectionConfidence === null ? null : Math.round(state.hands.left.detectionConfidence * 100),
  );
  const rightConfidence = useAppStore((state) =>
    state.hands.right.detectionConfidence === null ? null : Math.round(state.hands.right.detectionConfidence * 100),
  );

  const trackingLabel = (tracking: boolean) => (tracking ? "Tracking" : "No hand detected");
  const gestureLabel = (gesture: GestureName | null) => (gesture ? GESTURE_LABEL[gesture] : "—");
  const confidenceLabel = (percent: number | null) => (percent === null ? "—" : `${percent}%`);

  return (
    <div className={styles.readout}>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>L Tracking</span>
        <span className={styles.readoutValue}>{trackingLabel(leftTracking)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>R Tracking</span>
        <span className={styles.readoutValue}>{trackingLabel(rightTracking)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>L Gesture</span>
        <span className={styles.readoutValue}>{gestureLabel(leftGesture)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>R Gesture</span>
        <span className={styles.readoutValue}>{gestureLabel(rightGesture)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>L Confidence</span>
        <span className={styles.readoutValue}>{confidenceLabel(leftConfidence)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>R Confidence</span>
        <span className={styles.readoutValue}>{confidenceLabel(rightConfidence)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>Frame Rate</span>
        <span className={styles.readoutValue}>{fps} fps</span>
      </div>
    </div>
  );
}

export default GestureReadout;
