import { useRef } from "react";
import PanelFrame from "../../layout/PanelFrame";
import { useCamera } from "../../camera/useCamera";
import { useHandTracking } from "../../gesture/useHandTracking";
import { useGestureRecognizer } from "../../gesture/useGestureRecognizer";
import { useHandScreenPoints } from "../../gesture/useHandScreenPoints";
import { useInteractionContext } from "../../interaction/useInteractionContext";
import { useDwellActivation } from "../../interaction/useDwellActivation";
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

  // Order is load-bearing. These are all effects in one component, so React
  // runs them in call order within a single commit, and each reads what the
  // previous one wrote (via getState(), so the fresh value is visible).
  //   - useHandScreenPoints must precede useInteractionContext, which
  //     hit-tests the point it publishes.
  //   - useDwellActivation must precede useIntentDispatcher: it suppresses
  //     itself on a "confirmed" gesture, and the dispatcher rewrites that
  //     state to "executed".
  //   - useTwoHandGestureTracking MUST stay last — it overwrites
  //     interactionContext with two-hand-navigation as the final word for
  //     the frame (see its own docstring).
  useHandTracking(videoRef, trackingEnabled);
  useGestureRecognizer(trackingEnabled);
  useHandScreenPoints(trackingEnabled);
  useInteractionContext(trackingEnabled);
  useDwellActivation(trackingEnabled);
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
