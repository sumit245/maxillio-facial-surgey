import { useEffect, useRef } from "react";
import styles from "./gesture-capture.module.css";

interface CameraViewProps {
  stream: MediaStream;
}

/**
 * Binds the shared MediaStream to a <video> element for display. No
 * overlay (hand skeleton) yet — that's added once a gesture module reads
 * frames from the same stream via useCamera().
 */
function CameraView({ stream }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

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
  }, [stream]);

  return (
    <div className={styles.videoWrap}>
      <video ref={videoRef} className={styles.video} autoPlay muted playsInline />
    </div>
  );
}

export default CameraView;
