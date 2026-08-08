import { useAppStore } from "../../store/appStore";
import { GESTURE_LABEL } from "../../gesture/types";
import type { HandSlot } from "../../gesture/types";
import styles from "./gesture-capture.module.css";

/**
 * Confidence / gesture / tracking / frame-rate readout in the layout slots
 * ui-guidelines.md §14/§18 describe. Tracking, Confidence, and Active
 * Gesture are all real now (from MediaPipe hand detection + the
 * classifier/lifecycle tracker), shown per hand side by side (L/R columns
 * of the existing 2-column grid — no new CSS needed, items just flow
 * row-by-row across the two columns). Frame rate is genuinely live from
 * Window 4's render loop and stays a single shared value, not per-hand.
 */
function GestureReadout() {
  const fps = useAppStore((state) => state.fps);
  const leftHand = useAppStore((state) => state.hands.left);
  const rightHand = useAppStore((state) => state.hands.right);

  const trackingLabel = (hand: HandSlot) => (hand.landmarks ? "Tracking" : "No hand detected");
  const gestureLabel = (hand: HandSlot) => (hand.activeGesture ? GESTURE_LABEL[hand.activeGesture.name] : "—");
  const confidenceLabel = (hand: HandSlot) =>
    hand.detectionConfidence === null ? "—" : `${Math.round(hand.detectionConfidence * 100)}%`;

  return (
    <div className={styles.readout}>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>L Tracking</span>
        <span className={styles.readoutValue}>{trackingLabel(leftHand)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>R Tracking</span>
        <span className={styles.readoutValue}>{trackingLabel(rightHand)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>L Gesture</span>
        <span className={styles.readoutValue}>{gestureLabel(leftHand)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>R Gesture</span>
        <span className={styles.readoutValue}>{gestureLabel(rightHand)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>L Confidence</span>
        <span className={styles.readoutValue}>{confidenceLabel(leftHand)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>R Confidence</span>
        <span className={styles.readoutValue}>{confidenceLabel(rightHand)}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>Frame Rate</span>
        <span className={styles.readoutValue}>{fps} fps</span>
      </div>
    </div>
  );
}

export default GestureReadout;
