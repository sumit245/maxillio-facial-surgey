import { useRef } from "react";
import PanelFrame from "../../layout/PanelFrame";
import { useCamera } from "../../camera/useCamera";
import { useHandTracking } from "../../gesture/useHandTracking";
import CameraPermissionGate from "./CameraPermissionGate";
import CameraView from "./CameraView";
import HandSkeletonOverlay from "./HandSkeletonOverlay";
import GestureReadout from "./GestureReadout";
import styles from "./gesture-capture.module.css";

function GestureCaptureWindow() {
  const { stream, status, error, requestCamera } = useCamera();
  const videoRef = useRef<HTMLVideoElement>(null);

  useHandTracking(videoRef, status === "active");

  return (
    <PanelFrame title="Live Gesture Capture">
      <div className={styles.videoArea}>
        <CameraPermissionGate status={status} error={error} onRetry={requestCamera}>
          {stream ? (
            <CameraView stream={stream} videoRef={videoRef}>
              <HandSkeletonOverlay videoRef={videoRef} />
            </CameraView>
          ) : null}
        </CameraPermissionGate>
      </div>
      <GestureReadout />
    </PanelFrame>
  );
}

export default GestureCaptureWindow;
