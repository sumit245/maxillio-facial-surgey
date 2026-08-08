import { useRef } from "react";
import PanelFrame from "../../layout/PanelFrame";
import { useCamera } from "../../camera/useCamera";
import { useHandTracking } from "../../gesture/useHandTracking";
import { useGestureRecognizer } from "../../gesture/useGestureRecognizer";
import { useInteractionContext } from "../../interaction/useInteractionContext";
import { useIntentDispatcher } from "../../interaction/useIntentDispatcher";
import { useWristRotationTracking } from "../../gesture/useWristRotationTracking";
import { useTwoHandGestureTracking } from "../../gesture/useTwoHandGestureTracking";
import CameraPermissionGate from "./CameraPermissionGate";
import CameraView from "./CameraView";
import HandSkeletonOverlay from "./HandSkeletonOverlay";
import GestureReadout from "./GestureReadout";
import styles from "./gesture-capture.module.css";

function GestureCaptureWindow() {
  const { stream, status, error, requestCamera } = useCamera();
  const videoRef = useRef<HTMLVideoElement>(null);
  const trackingEnabled = status === "active";

  useHandTracking(videoRef, trackingEnabled);
  useGestureRecognizer(trackingEnabled);
  useInteractionContext(videoRef, trackingEnabled);
  useIntentDispatcher(trackingEnabled);
  useWristRotationTracking(trackingEnabled);
  useTwoHandGestureTracking(trackingEnabled);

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
