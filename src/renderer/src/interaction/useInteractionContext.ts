import { useEffect, type RefObject } from "react";
import { useAppStore } from "../store/appStore";
import type { Hand, Landmark } from "../gesture/types";

function pointInRect(point: { x: number; y: number }, rect: DOMRect): boolean {
  return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;
}

/**
 * interaction-model.md §7 — only one context active at a time per hand.
 * Derives each hand's context from its index-fingertip position (converted
 * to viewport coordinates via the video's own bounding rect) hit-tested
 * against Window 4's canvas and Window 2's tool-palette region. Window 2
 * is DOM (data-window="tool-palette" on its scroll region, data-tool-
 * card-id on each card), Window 4 is a <canvas> — two different hit-
 * testing mechanisms because they're two different kinds of elements.
 * Window 3 (toolbar) hit-testing lands in P5.
 *
 * The canvas/tool-palette DOM lookups happen once per effect run (not once
 * per hand) since Window 4 has one canvas and Window 2 one palette
 * regardless of hand count — only the per-hand screen-point and hit-test
 * comparison repeats.
 */
export function useInteractionContext(videoRef: RefObject<HTMLVideoElement | null>, enabled: boolean) {
  const leftLandmarks = useAppStore((state) => state.hands.left.landmarks);
  const rightLandmarks = useAppStore((state) => state.hands.right.landmarks);
  const selectedToolId = useAppStore((state) => state.selectedToolId);
  const setHandScreenPoint = useAppStore((state) => state.setHandScreenPoint);
  const setCanvasRect = useAppStore((state) => state.setCanvasRect);
  const setInteractionContext = useAppStore((state) => state.setInteractionContext);

  useEffect(() => {
    const videoRect = videoRef.current?.getBoundingClientRect() ?? null;
    const canvas = document.querySelector("canvas");
    const canvasRect = canvas?.getBoundingClientRect() ?? null;
    setCanvasRect(canvasRect);
    const toolPaletteRegion = document.querySelector('[data-window="tool-palette"]');
    const toolPaletteRect = toolPaletteRegion?.getBoundingClientRect() ?? null;

    const deriveForHand = (hand: Hand, handLandmarks: Landmark[] | null) => {
      if (!enabled || !handLandmarks) {
        setHandScreenPoint(hand, null);
        setInteractionContext(hand, { kind: "idle" });
        return;
      }
      // Landmarks exist but the video element isn't ready yet — skip this
      // hand silently this frame rather than forcing it to idle.
      if (!videoRect) return;

      const indexTip = handLandmarks[8];
      const screenPoint = {
        x: videoRect.left + indexTip.x * videoRect.width,
        y: videoRect.top + indexTip.y * videoRect.height,
      };
      setHandScreenPoint(hand, screenPoint);

      if (canvasRect && pointInRect(screenPoint, canvasRect)) {
        setInteractionContext(hand, selectedToolId ? { kind: "anatomy-interaction" } : { kind: "camera-navigation" });
        return;
      }

      if (toolPaletteRect && pointInRect(screenPoint, toolPaletteRect)) {
        let hoveredToolId: string | null = null;
        for (const card of document.querySelectorAll<HTMLElement>("[data-tool-card-id]")) {
          if (pointInRect(screenPoint, card.getBoundingClientRect())) {
            hoveredToolId = card.dataset.toolCardId ?? null;
            break;
          }
        }
        setInteractionContext(hand, { kind: "tool-selection", hoveredToolId });
        return;
      }

      setInteractionContext(hand, { kind: "idle" });
    };

    deriveForHand("left", leftLandmarks);
    deriveForHand("right", rightLandmarks);
  }, [
    enabled,
    leftLandmarks,
    rightLandmarks,
    videoRef,
    selectedToolId,
    setHandScreenPoint,
    setCanvasRect,
    setInteractionContext,
  ]);
}
