export type ToolContactState = "idle" | "approaching" | "hovering" | "contact" | "operating" | "leaving";

// Tunable MVP thresholds, in the same world-unit scale as PATIENT's
// bounding spheres (data/patient.ts) — starting points, not clinically
// calibrated. HOVER is "close but not touching"; APPROACH is "closing in
// from a distance"; beyond APPROACH_DISTANCE nothing is happening yet.
const HOVER_DISTANCE = 0.15;
const APPROACH_DISTANCE = 0.45;

/**
 * interaction-model.md §19's Approaching -> Hovering -> Contact ->
 * Operating -> Leaving (back to idle). Pure, no store/DOM access — same
 * style as gesture/gestureLifecycle.ts's GestureLifecycleTracker. Driven
 * every frame by HandToolProjector with the tool tip's signed distance to
 * the nearest region's surface (from O3's per-region check) and whether
 * the caller has independently decided the tool is "operating" (a real
 * cut/action in progress — O5's gesture+tool-category gating, not this
 * class's concern).
 */
export class ToolContactStateTracker {
  private state: ToolContactState = "idle";

  step(active: boolean, surfaceDistance: number, toolRadius: number, operating: boolean): ToolContactState {
    if (!active) {
      this.state = "idle";
      return this.state;
    }

    if (surfaceDistance <= toolRadius) {
      this.state = operating ? "operating" : "contact";
    } else if (surfaceDistance <= HOVER_DISTANCE) {
      this.state = this.state === "contact" || this.state === "operating" ? "leaving" : "hovering";
    } else if (surfaceDistance <= APPROACH_DISTANCE) {
      this.state = this.state === "leaving" ? "idle" : "approaching";
    } else {
      this.state = "idle";
    }

    return this.state;
  }

  reset(): void {
    this.state = "idle";
  }
}
