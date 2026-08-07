import { useAppStore } from "../../store/appStore";
import styles from "./gesture-capture.module.css";

/**
 * Confidence / gesture / tracking / frame-rate readout in the layout slots
 * ui-guidelines.md §14/§18 describe. Tracking and gesture values are
 * placeholders until the gesture-recognition module exists; frame rate is
 * the one genuinely live value (from Window 4's render loop).
 */
function GestureReadout() {
  const fps = useAppStore((state) => state.fps);
  const placeholder = useAppStore((state) => state.placeholderStatus);

  return (
    <div className={styles.readout}>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>Tracking</span>
        <span className={styles.readoutValue}>{placeholder.tracking}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>Active Gesture</span>
        <span className={styles.readoutValue}>{placeholder.gestureLabel}</span>
      </div>
      <div className={styles.readoutItem}>
        <span className={styles.readoutLabel}>Confidence</span>
        <span className={styles.readoutValue}>
          {placeholder.gestureConfidence === null ? "—" : `${placeholder.gestureConfidence}%`}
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
