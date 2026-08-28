import { useEffect, useRef } from "react";
import { useAppStore } from "../store/appStore";
import { classifyTwoHandGesture } from "./classifyTwoHandGesture";

// Tunable MVP starting point — maps CSS-px distance delta to a zoomBy()
// scale factor. Whether this feels right can only be judged with real
// hands, same caveat as CameraRig.tsx's ROTATE_SENSITIVITY/PAN_SENSITIVITY.
const ZOOM_SENSITIVITY = 0.01;

/**
 * gesture-specification.md §9's Two-Hand Spread (zoom in) / Two-Hand Pinch
 * (zoom out) / Two-Hand Translation (pan) — continuous controls, so this
 * bypasses the discrete gesture/intent pipeline entirely, the same
 * architectural choice already established for single-hand wrist rotation
 * (useWristRotationTracking.ts).
 *
 * Gated on: both hands present and open_hand held/confirmed (the same
 * pose the single-hand wrist-rotation gate already uses — "open both
 * hands to control the camera" is one discoverable mental model), the
 * two-hand midpoint inside Window 4's canvas, and no tool selected
 * (mirrors camera-navigation's own gating).
 *
 * Must mount LAST in GestureCaptureWindow.tsx: while actively driving a
 * recognized gesture, this writes interactionContext.kind =
 * "two-hand-navigation" for both hands, which — because it runs after
 * useInteractionContext.ts in the same commit — is the final word for
 * that frame. That's what makes two-hand navigation mutually exclusive
 * with single-hand wrist-rotation/tool-selection/anatomy-interaction
 * without an explicit cross-hook check: once both hands are in
 * two-hand-navigation, neither of those other gates match anymore.
 *
 * On frames where both hands are gated but motionless (classification is
 * "none"), this deliberately does NOT force two-hand-navigation context —
 * two hands merely being present shouldn't suppress single-hand wrist
 * rotation on whichever hand is actually moving. It's opt-in by motion,
 * not by presence.
 */
export function useTwoHandGestureTracking(enabled: boolean): void {
  const leftLandmarks = useAppStore((state) => state.hands.left.landmarks);
  const rightLandmarks = useAppStore((state) => state.hands.right.landmarks);
  const prevDistance = useRef<number | null>(null);
  const prevMidpoint = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const state = useAppStore.getState();
    const leftPoint = state.hands.left.screenPoint;
    const rightPoint = state.hands.right.screenPoint;
    const leftGesture = state.hands.left.activeGesture;
    const rightGesture = state.hands.right.activeGesture;

    const handOpenAndHeld = (gesture: typeof leftGesture) =>
      !!gesture && gesture.name === "open_hand" && (gesture.state === "held" || gesture.state === "confirmed");

    const midpoint =
      leftPoint && rightPoint
        ? { x: (leftPoint.x + rightPoint.x) / 2, y: (leftPoint.y + rightPoint.y) / 2 }
        : null;

    const gated =
      enabled &&
      !!leftLandmarks &&
      !!rightLandmarks &&
      !!leftPoint &&
      !!rightPoint &&
      !!midpoint &&
      !!state.canvasRect &&
      pointInRect(midpoint, state.canvasRect) &&
      !state.selectedToolId &&
      handOpenAndHeld(leftGesture) &&
      handOpenAndHeld(rightGesture);

    if (!gated || !leftPoint || !rightPoint) {
      prevDistance.current = null;
      prevMidpoint.current = null;
      return;
    }

    const classification = classifyTwoHandGesture(leftPoint, rightPoint, prevDistance.current, prevMidpoint.current);
    const distance = Math.hypot(rightPoint.x - leftPoint.x, rightPoint.y - leftPoint.y);
    const midpointNow = { x: (leftPoint.x + rightPoint.x) / 2, y: (leftPoint.y + rightPoint.y) / 2 };

    if (classification.gesture === "two-hand-spread" || classification.gesture === "two-hand-pinch") {
      // Spreading apart (positive distanceDelta) dollies in — mirrors
      // CameraRig's existing zoomStep convention (ZOOM_STEP_SCALE < 1
      // already zooms in), so a scale < 1 here for a positive delta.
      const scale = 1 - classification.distanceDelta * ZOOM_SENSITIVITY;
      state.cameraApi?.zoomBy(scale);
      state.setInteractionContext("left", { kind: "two-hand-navigation" });
      state.setInteractionContext("right", { kind: "two-hand-navigation" });
    } else if (classification.gesture === "two-hand-translation") {
      // Moves the PATIENT, not the camera: dragging both hands right should
      // slide the patient right, which is the opposite sign to panning the
      // camera right. Zoom stays a camera dolly above — scaling a patient
      // isn't anatomically meaningful.
      const delta = state.cameraApi?.screenDeltaToWorldDelta(
        classification.midpointDelta.x,
        classification.midpointDelta.y,
      );
      if (delta) state.translatePatientBy(delta);
      state.setInteractionContext("left", { kind: "two-hand-navigation" });
      state.setInteractionContext("right", { kind: "two-hand-navigation" });
    }

    prevDistance.current = distance;
    prevMidpoint.current = midpointNow;
  }, [enabled, leftLandmarks, rightLandmarks]);
}

function pointInRect(point: { x: number; y: number }, rect: DOMRect): boolean {
  return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;
}
