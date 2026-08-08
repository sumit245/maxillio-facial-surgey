import { useEffect, useRef, type RefObject } from "react";
import { useAppStore } from "../../store/appStore";
import { HAND_CONNECTIONS } from "../../gesture/handSkeletonGeometry";
import styles from "./gesture-capture.module.css";

interface HandSkeletonOverlayProps {
  videoRef: RefObject<HTMLVideoElement | null>;
}

/**
 * Draws the 21 landmark points + connections on top of the video feed.
 * Landmarks are normalized [0,1] within the video frame; scaling by the
 * video's *rendered* (clientWidth/Height) size is a close match as long as
 * the video's intrinsic aspect ratio matches its container (object-fit:
 * cover) — a minor known skew edge case otherwise, acceptable for this
 * milestone.
 *
 * Still draws one hand (right takes priority when both are present) — P4
 * draws both hands with a left/right color distinction.
 */
function HandSkeletonOverlay({ videoRef }: HandSkeletonOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const leftLandmarks = useAppStore((state) => state.hands.left.landmarks);
  const rightLandmarks = useAppStore((state) => state.hands.right.landmarks);
  const landmarks = rightLandmarks ?? leftLandmarks;

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = video.clientWidth;
    const height = video.clientHeight;
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);

    if (!landmarks) return;

    ctx.strokeStyle = "#00bcd4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const connection of HAND_CONNECTIONS) {
      const start = landmarks[connection.start];
      const end = landmarks[connection.end];
      if (!start || !end) continue;
      ctx.moveTo(start.x * width, start.y * height);
      ctx.lineTo(end.x * width, end.y * height);
    }
    ctx.stroke();

    ctx.fillStyle = "#4caf50";
    for (const point of landmarks) {
      ctx.beginPath();
      ctx.arc(point.x * width, point.y * height, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [landmarks, videoRef]);

  return <canvas ref={canvasRef} className={styles.skeletonOverlay} />;
}

export default HandSkeletonOverlay;
