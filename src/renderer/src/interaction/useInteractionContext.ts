import { useEffect, type RefObject } from "react";
import { useAppStore } from "../store/appStore";

function pointInRect(point: { x: number; y: number }, rect: DOMRect): boolean {
  return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;
}

/**
 * interaction-model.md §7 — only one context active at a time. Derives it
 * from the hand's index-fingertip position (converted to viewport
 * coordinates via the video's own bounding rect) hit-tested against
 * Window 4's canvas and Window 2's tool-palette region. Window 2 is DOM
 * (data-window="tool-palette" on its scroll region, data-tool-card-id on
 * each card), Window 4 is a <canvas> — two different hit-testing
 * mechanisms because they're two different kinds of elements.
 */
export function useInteractionContext(videoRef: RefObject<HTMLVideoElement | null>, enabled: boolean) {
  const handLandmarks = useAppStore((state) => state.handLandmarks);
  const selectedToolId = useAppStore((state) => state.selectedToolId);
  const setHandScreenPoint = useAppStore((state) => state.setHandScreenPoint);
  const setCanvasRect = useAppStore((state) => state.setCanvasRect);
  const setInteractionContext = useAppStore((state) => state.setInteractionContext);

  useEffect(() => {
    if (!enabled || !handLandmarks) {
      setHandScreenPoint(null);
      setInteractionContext({ kind: "idle" });
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    const videoRect = video.getBoundingClientRect();
    const indexTip = handLandmarks[8];
    const screenPoint = {
      x: videoRect.left + indexTip.x * videoRect.width,
      y: videoRect.top + indexTip.y * videoRect.height,
    };
    setHandScreenPoint(screenPoint);

    const canvas = document.querySelector("canvas");
    const canvasRect = canvas?.getBoundingClientRect() ?? null;
    setCanvasRect(canvasRect);

    if (canvasRect && pointInRect(screenPoint, canvasRect)) {
      setInteractionContext(selectedToolId ? { kind: "anatomy-interaction" } : { kind: "camera-navigation" });
      return;
    }

    const toolPaletteRegion = document.querySelector('[data-window="tool-palette"]');
    const toolPaletteRect = toolPaletteRegion?.getBoundingClientRect() ?? null;
    if (toolPaletteRect && pointInRect(screenPoint, toolPaletteRect)) {
      let hoveredToolId: string | null = null;
      for (const card of document.querySelectorAll<HTMLElement>("[data-tool-card-id]")) {
        if (pointInRect(screenPoint, card.getBoundingClientRect())) {
          hoveredToolId = card.dataset.toolCardId ?? null;
          break;
        }
      }
      setInteractionContext({ kind: "tool-selection", hoveredToolId });
      return;
    }

    setInteractionContext({ kind: "idle" });
  }, [enabled, handLandmarks, videoRef, selectedToolId, setHandScreenPoint, setCanvasRect, setInteractionContext]);
}
