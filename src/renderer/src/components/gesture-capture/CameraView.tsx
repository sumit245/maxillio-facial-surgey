import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import styles from "./gesture-capture.module.css";

interface CameraViewProps {
  stream: MediaStream;
  videoRef?: RefObject<HTMLVideoElement | null>;
  children?: ReactNode;
}

/**
 * Binds the shared MediaStream to a <video> element for display. Accepts an
 * external videoRef so a sibling gesture-tracking pipeline can read frames
 * from the same element MediaPipe needs, and a children slot so the hand
 * skeleton overlay can render inside the same positioned wrapper.
 */
function CameraView({ stream, videoRef: externalRef, children }: CameraViewProps) {
  const internalRef = useRef<HTMLVideoElement>(null);
  const videoRef = externalRef ?? internalRef;

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.srcObject = stream;
    }
    return () => {
      if (video) {
        video.srcObject = null;
      }
    };
  }, [stream, videoRef]);

  return (
    <div className={styles.videoWrap}>
      <video ref={videoRef} className={styles.video} autoPlay muted playsInline />
      {children}
    </div>
  );
}

export default CameraView;
