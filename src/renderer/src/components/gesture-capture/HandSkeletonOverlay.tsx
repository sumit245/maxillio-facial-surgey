import { useEffect, useRef, type RefObject } from "react";
import { useAppStore } from "../../store/appStore";
import { HAND_CONNECTIONS } from "../../gesture/handSkeletonGeometry";
import type { Landmark } from "../../gesture/types";
import styles from "./gesture-capture.module.css";

interface HandSkeletonOverlayProps {
  videoRef: RefObject<HTMLVideoElement | null>;
}

// Mirrors theme/tokens.css's --color-hand-left/--color-hand-right — canvas
// 2D context can't resolve CSS custom properties directly, so these are
// the same hex values duplicated here (same approach the single-hand
// version already used for its hardcoded stroke/fill colors).
const HAND_COLOR = { left: "#2979ff", right: "#00bcd4" } as const;

/**
 * Draws the 21 landmark points + connections on top of the video feed, for
 * both hands at once, each in its own color (left blue, right cyan) so
 * they're distinguishable at a glance. Landmarks are normalized [0,1]
 * within the video frame; scaling by the video's *rendered*
 * (clientWidth/Height) size is a close match as long as the video's
 * intrinsic aspect ratio matches its container (object-fit: cover) — a
 * minor known skew edge case otherwise, acceptable for this milestone.
 */
function HandSkeletonOverlay({ videoRef }: HandSkeletonOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const leftLandmarks = useAppStore((state) => state.hands.left.landmarks);
  const rightLandmarks = useAppStore((state) => state.hands.right.landmarks);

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

    const draw = (landmarks: Landmark[] | null, color: string) => {
      if (!landmarks) return;

      ctx.strokeStyle = color;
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

      ctx.fillStyle = color;
      for (const point of landmarks) {
        ctx.beginPath();
        ctx.arc(point.x * width, point.y * height, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    draw(leftLandmarks, HAND_COLOR.left);
    draw(rightLandmarks, HAND_COLOR.right);
  }, [leftLandmarks, rightLandmarks, videoRef]);

  return <canvas ref={canvasRef} className={styles.skeletonOverlay} />;
}

export default HandSkeletonOverlay;
