import type { ClassificationResult, GestureCategory, GestureEvent, GestureName, LifecycleState } from "./types";

// Tunable MVP defaults — starting points, not clinically calibrated values.
const MIN_CONFIDENCE = 0.6; // gesture-specification.md §6 "minimum confidence"
const HOLD_DURATION_MS = 350; // §6 "required hold duration"
const MAX_MOVEMENT = 0.05; // §6 "allowed movement threshold" — normalized [0,1] frame units
const STABLE_FRAME_WINDOW = 5; // consecutive frames the same gesture must classify before counting as stable

const CATEGORY_BY_GESTURE: Record<GestureName, GestureCategory> = {
  open_hand: "navigation",
  closed_fist: "navigation",
  pinch: "tool-selection",
  index_point: "tool-selection",
  palm_toward_camera: "camera-control",
  none: "navigation",
};

interface Candidate {
  gesture: GestureName;
  gestureId: string;
  startTime: number;
  startWristPos: { x: number; y: number };
  stableFrameCount: number;
  confirmedEmitted: boolean;
}

/**
 * gesture-specification.md §5/§22: Detected -> Validated -> Held ->
 * Confirmed -> Executed -> Released. Any single-frame failure (confidence
 * drop, movement threshold exceeded, gesture identity change) resets to a
 * fresh candidate rather than carrying state forward — this is what
 * "prevents accidental activation" (architecture.md §7) means in code.
 * "Executed" is not set here — the intent dispatcher (N5) sets it once it
 * has actually acted on a "confirmed" event.
 */
export class GestureLifecycleTracker {
  private candidate: Candidate | null = null;

  step(
    classification: ClassificationResult,
    wristPos: { x: number; y: number },
    now: number,
    hand: "left" | "right",
  ): GestureEvent | null {
    const { gesture, confidence } = classification;

    if (gesture === "none" || confidence < MIN_CONFIDENCE) {
      return this.release(now, hand);
    }

    if (!this.candidate || this.candidate.gesture !== gesture) {
      const releasedEvent = this.candidate ? this.release(now, hand) : null;
      this.startCandidate(gesture, wristPos, now);
      return releasedEvent ?? this.buildEvent(gesture, confidence, "detected", now, hand);
    }

    const moved = Math.hypot(
      wristPos.x - this.candidate.startWristPos.x,
      wristPos.y - this.candidate.startWristPos.y,
    );
    if (moved > MAX_MOVEMENT) {
      this.startCandidate(gesture, wristPos, now);
      return this.buildEvent(gesture, confidence, "detected", now, hand);
    }

    this.candidate.stableFrameCount += 1;
    const elapsed = now - this.candidate.startTime;
    const stable = this.candidate.stableFrameCount >= STABLE_FRAME_WINDOW;

    if (!stable) {
      return this.buildEvent(gesture, confidence, "detected", now, hand);
    }
    if (elapsed < HOLD_DURATION_MS) {
      return this.buildEvent(gesture, confidence, "validated", now, hand);
    }
    if (!this.candidate.confirmedEmitted) {
      this.candidate.confirmedEmitted = true;
      return this.buildEvent(gesture, confidence, "confirmed", now, hand);
    }
    return this.buildEvent(gesture, confidence, "held", now, hand);
  }

  reset(): void {
    this.candidate = null;
  }

  private startCandidate(gesture: GestureName, wristPos: { x: number; y: number }, now: number): void {
    this.candidate = {
      gesture,
      gestureId: crypto.randomUUID(),
      startTime: now,
      startWristPos: wristPos,
      stableFrameCount: 1,
      confirmedEmitted: false,
    };
  }

  private release(now: number, hand: "left" | "right"): GestureEvent | null {
    if (!this.candidate) return null;
    const event = this.buildEvent(this.candidate.gesture, 0, "released", now, hand);
    this.candidate = null;
    return event;
  }

  private buildEvent(
    name: GestureName,
    confidence: number,
    state: LifecycleState,
    now: number,
    hand: "left" | "right",
  ): GestureEvent {
    const candidate = this.candidate;
    return {
      gestureId: candidate?.gestureId ?? crypto.randomUUID(),
      name,
      category: CATEGORY_BY_GESTURE[name],
      confidence,
      timestamp: now,
      hand,
      duration: candidate ? now - candidate.startTime : 0,
      state,
    };
  }
}
