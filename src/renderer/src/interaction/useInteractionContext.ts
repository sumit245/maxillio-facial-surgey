import { useEffect } from "react";
import { useAppStore } from "../store/appStore";
import type { Hand } from "../gesture/types";
import type { ToolbarActionId } from "./types";
import type { ToolCategory } from "../types/tool";

function pointInRect(point: { x: number; y: number }, rect: DOMRect): boolean {
  return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;
}

/**
 * interaction-model.md §7 — only one context active at a time per hand.
 * Hit-tests each hand's screen point (computed upstream by
 * useHandScreenPoints, in viewport CSS px) against Window 4's canvas,
 * Window 2's tool-palette and category-tab regions, and Window 3's
 * context-toolbar region. Window 2/3 are DOM (data-window=... on their
 * containers, data-tool-card-id / data-tool-category-id /
 * data-toolbar-action-id on each item), Window 4 is a <canvas> — two
 * different hit-testing mechanisms because they're two different kinds of
 * element.
 *
 * The region lookups happen once per effect run (not once per hand) since
 * each window has exactly one such element regardless of hand count — only
 * the per-hand hit-test comparison repeats.
 */
export function useInteractionContext(enabled: boolean) {
  const leftScreenPoint = useAppStore((state) => state.hands.left.screenPoint);
  const rightScreenPoint = useAppStore((state) => state.hands.right.screenPoint);
  const selectedToolId = useAppStore((state) => state.selectedToolId);
  const referencePanelOpen = useAppStore((state) => state.referencePanelOpen);
  const treatmentPanelOpen = useAppStore((state) => state.treatmentPanelOpen);
  const setCanvasRect = useAppStore((state) => state.setCanvasRect);
  const setInteractionContext = useAppStore((state) => state.setInteractionContext);

  useEffect(() => {
    // Scoped to the workspace: a bare querySelector("canvas") returned
    // HandSkeletonOverlay's canvas instead (Window 1 renders first), which
    // made canvasRect equal the camera panel's rect. Since the hand point
    // used to be confined to that same rect, the canvas branch below matched
    // unconditionally and the palette/toolbar branches were unreachable.
    // Prefer the canvas itself over its host: HandToolProjector derives NDC
    // from this rect, so host padding/border would silently skew the
    // projection.
    const workspaceHost = document.querySelector('[data-window="workspace"]');
    const workspaceCanvas = workspaceHost?.querySelector("canvas") ?? null;
    const canvasRect = (workspaceCanvas ?? workspaceHost)?.getBoundingClientRect() ?? null;
    setCanvasRect(canvasRect);

    const toolPaletteRect =
      document.querySelector('[data-window="tool-palette"]')?.getBoundingClientRect() ?? null;
    const toolCategoriesRect =
      document.querySelector('[data-window="tool-categories"]')?.getBoundingClientRect() ?? null;
    const toolbarRect =
      document.querySelector('[data-window="context-toolbar"]')?.getBoundingClientRect() ?? null;

    const deriveForHand = (hand: Hand, screenPoint: { x: number; y: number } | null) => {
      if (!enabled || !screenPoint) {
        setInteractionContext(hand, { kind: "idle" });
        return;
      }

      // The anatomy reference and treatment recommendation overlays both
      // cover Window 4's canvas (AnatomyReferencePanel.tsx,
      // TreatmentRecommendationPanel.tsx). The canvas is still mounted and
      // its rect still matches, so without this the hand would keep
      // spawning/driving a tool proxy the surgeon can't even see.
      if (canvasRect && !referencePanelOpen && !treatmentPanelOpen && pointInRect(screenPoint, canvasRect)) {
        setInteractionContext(hand, selectedToolId ? { kind: "anatomy-interaction" } : { kind: "camera-navigation" });
        return;
      }

      if (toolCategoriesRect && pointInRect(screenPoint, toolCategoriesRect)) {
        let hoveredCategoryId: ToolCategory | null = null;
        for (const tab of document.querySelectorAll<HTMLElement>("[data-tool-category-id]")) {
          if (pointInRect(screenPoint, tab.getBoundingClientRect())) {
            hoveredCategoryId = (tab.dataset.toolCategoryId as ToolCategory) ?? null;
            break;
          }
        }
        setInteractionContext(hand, { kind: "tool-category-selection", hoveredCategoryId });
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

    deriveForHand("left", leftScreenPoint);
    deriveForHand("right", rightScreenPoint);
  }, [
    enabled,
    leftScreenPoint,
    rightScreenPoint,
    selectedToolId,
    referencePanelOpen,
    treatmentPanelOpen,
    setCanvasRect,
    setInteractionContext,
  ]);
}
