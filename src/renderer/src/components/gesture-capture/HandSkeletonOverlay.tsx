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
 * they're distinguishable at a glance.
 *
 * Landmarks are normalized [0,1] against the SOURCE frame, but the video is
 * `object-fit: cover` in a tall 380px panel, so the browser scales the frame
 * up to cover the box and crops the overflow. Scaling normalized coords by
 * the rendered box directly (as this did previously) therefore drifted
 * increasingly toward the frame edges. projectCover reproduces what cover
 * actually does — uniform max() scale, centred, overflow cropped — so the
 * drawn skeleton sits on the hand everywhere, not just mid-frame. This
 * matters more than it used to: the self-view is now the only feedback the
 * surgeon has about where their hand sits within the trackable region.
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

    // Replicate object-fit: cover. Before intrinsic dimensions are known
    // (readyState 0), fall back to the box so nothing divides by zero.
    const sourceWidth = video.videoWidth || width;
    const sourceHeight = video.videoHeight || height;
    const scale = Math.max(width / sourceWidth, height / sourceHeight);
    const drawnWidth = sourceWidth * scale;
    const drawnHeight = sourceHeight * scale;
    const offsetX = (width - drawnWidth) / 2;
    const offsetY = (height - drawnHeight) / 2;
    const toCanvasX = (x: number) => offsetX + x * drawnWidth;
    const toCanvasY = (y: number) => offsetY + y * drawnHeight;

    const draw = (landmarks: Landmark[] | null, color: string) => {
      if (!landmarks) return;

      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const connection of HAND_CONNECTIONS) {
        const start = landmarks[connection.start];
        const end = landmarks[connection.end];
        if (!start || !end) continue;
        ctx.moveTo(toCanvasX(start.x), toCanvasY(start.y));
        ctx.lineTo(toCanvasX(end.x), toCanvasY(end.y));
      }
      ctx.stroke();

      ctx.fillStyle = color;
      for (const point of landmarks) {
        ctx.beginPath();
        ctx.arc(toCanvasX(point.x), toCanvasY(point.y), 3, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    draw(leftLandmarks, HAND_COLOR.left);
    draw(rightLandmarks, HAND_COLOR.right);
  }, [leftLandmarks, rightLandmarks, videoRef]);

  return <canvas ref={canvasRef} className={styles.skeletonOverlay} />;
}

export default HandSkeletonOverlay;
