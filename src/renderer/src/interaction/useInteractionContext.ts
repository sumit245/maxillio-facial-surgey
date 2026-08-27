import { useEffect, type RefObject } from "react";
import { useAppStore } from "../store/appStore";
import type { Hand, Landmark } from "../gesture/types";
import type { ToolbarActionId } from "./types";

function pointInRect(point: { x: number; y: number }, rect: DOMRect): boolean {
  return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;
}

/**
 * interaction-model.md §7 — only one context active at a time per hand.
 * Derives each hand's context from its index-fingertip position (converted
 * to viewport coordinates via the video's own bounding rect) hit-tested
 * against Window 4's canvas, Window 2's tool-palette region, and Window 3's
 * context-toolbar region. Window 2/3 are DOM (data-window="tool-palette"/
 * "context-toolbar" on their container, data-tool-card-id/data-toolbar-
 * action-id on each item), Window 4 is a <canvas> — two different
 * hit-testing mechanisms because they're two different kinds of elements.
 *
 * The canvas/tool-palette/toolbar DOM lookups happen once per effect run
 * (not once per hand) since each window has exactly one such element
 * regardless of hand count — only the per-hand screen-point and hit-test
 * comparison repeats.
 */
export function useInteractionContext(videoRef: RefObject<HTMLVideoElement | null>, enabled: boolean) {
  const leftLandmarks = useAppStore((state) => state.hands.left.landmarks);
  const rightLandmarks = useAppStore((state) => state.hands.right.landmarks);
  const selectedToolId = useAppStore((state) => state.selectedToolId);
  const referencePanelOpen = useAppStore((state) => state.referencePanelOpen);
  const treatmentPanelOpen = useAppStore((state) => state.treatmentPanelOpen);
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
    const toolbarRegion = document.querySelector('[data-window="context-toolbar"]');
    const toolbarRect = toolbarRegion?.getBoundingClientRect() ?? null;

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

      // The anatomy reference and treatment recommendation overlays both
      // cover Window 4's canvas (AnatomyReferencePanel.tsx,
      // TreatmentRecommendationPanel.tsx). The canvas is still mounted and
      // its rect still matches, so without this the hand would keep
      // spawning/driving a tool proxy the surgeon can't even see.
      if (canvasRect && !referencePanelOpen && !treatmentPanelOpen && pointInRect(screenPoint, canvasRect)) {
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

      if (toolbarRect && pointInRect(screenPoint, toolbarRect)) {
        let hoveredActionId: ToolbarActionId | null = null;
        for (const button of document.querySelectorAll<HTMLElement>("[data-toolbar-action-id]")) {
          if (pointInRect(screenPoint, button.getBoundingClientRect())) {
            hoveredActionId = (button.dataset.toolbarActionId as ToolbarActionId) ?? null;
            break;
          }
        }
        setInteractionContext(hand, { kind: "toolbar-interaction", hoveredActionId });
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
    referencePanelOpen,
    treatmentPanelOpen,
    setHandScreenPoint,
    setCanvasRect,
    setInteractionContext,
  ]);
}
