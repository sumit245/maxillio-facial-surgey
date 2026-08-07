import PanelFrame from "../../layout/PanelFrame";
import { useCamera } from "../../camera/useCamera";
import CameraPermissionGate from "./CameraPermissionGate";
import CameraView from "./CameraView";
import GestureReadout from "./GestureReadout";
import styles from "./gesture-capture.module.css";

function GestureCaptureWindow() {
  const { stream, status, error, requestCamera } = useCamera();

  return (
    <PanelFrame title="Live Gesture Capture">
      <div className={styles.videoArea}>
        <CameraPermissionGate status={status} error={error} onRetry={requestCamera}>
          {stream ? <CameraView stream={stream} /> : null}
        </CameraPermissionGate>
      </div>
      <GestureReadout />
    </PanelFrame>
  );
}

export default GestureCaptureWindow;
