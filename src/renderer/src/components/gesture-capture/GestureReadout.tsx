import { useAppStore } from "../../store/appStore";
import { GESTURE_LABEL } from "../../gesture/types";
import styles from "./gesture-capture.module.css";

/**
 * Confidence / gesture / tracking / frame-rate readout in the layout slots
 * ui-guidelines.md §14/§18 describe. Tracking, Confidence, and Active
 * Gesture are all real now (from MediaPipe hand detection + the
 * classifier/lifecycle tracker). Frame rate is genuinely live from
 * Window 4's render loop.
 */
function GestureReadout() {
  const fps = useAppStore((state) => state.fps);
  const handLandmarks = useAppStore((state) => state.handLandmarks);
  const handDetectionConfidence = useAppStore((state) => state.handDetectionConfidence);
  const activeGesture = useAppStore((state) => state.activeGesture);

  const trackingLabel = handLandmarks ? "Tracking" : "No hand detected";
  const gestureLabel = activeGesture ? GESTURE_LABEL[activeGesture.name] : "—";

  return (
    <div className={styles.readout}>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>Tracking</span>
        <span className={styles.readoutValue}>{trackingLabel}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>Active Gesture</span>
        <span className={styles.readoutValue}>{gestureLabel}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>Confidence</span>
        <span className={styles.readoutValue}>
          {handDetectionConfidence === null ? "—" : `${Math.round(handDetectionConfidence * 100)}%`}
        </span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>Frame Rate</span>
        <span className={styles.readoutValue}>{fps} fps</span>
      </div>
    </div>
  );
}

export default GestureReadout;
