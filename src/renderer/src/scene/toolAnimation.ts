import type { Object3D } from "three";
import type { ToolActionType } from "./toolAction";

/**
 * Sub-node names authored by tools/generate-instruments.py. If a name changes
 * there without changing it here the animation silently stops — the generator
 * asserts this exact set before export to catch that.
 */
export const ANIMATED_NODE_NAMES = ["bit", "plunger", "jaw_upper", "jaw_lower"] as const;

// Drill spin, radians/sec at full engagement. Fast enough to read as powered,
// deliberately not so fast it strobes against a 60Hz frame rate.
const DRILL_SPIN_RATE = 26;
// How far the syringe plunger travels, as a fraction of the model's length.
const PLUNGER_TRAVEL = 0.18;
// Jaw closing angle, radians.
const JAW_CLOSE = 0.13;
// Screw-seating rotation rate, radians/sec.
const DRIVER_SEAT_RATE = 3.2;
// Blade plunge depth (fraction of length) and the fine oscillation on top.
const BLADE_PLUNGE = 0.05;
const BLADE_JUDDER = 0.012;
const BLADE_JUDDER_RATE = 22;

/**
 * Drives an instrument's moving parts for the action it is performing.
 *
 * `engagement` (0..1) is how far into the action we are, eased by the caller,
 * so an action starts and stops smoothly instead of snapping on the frame the
 * gesture is recognised. At 0 every part must return to rest — this is called
 * every frame regardless of state, so it is also responsible for cleanly
 * undoing itself.
 *
 * Mutates the object graph directly and returns a shaft offset for the caller
 * to apply. Nothing here touches React or the store: it runs inside a useFrame
 * and must not allocate or trigger a render.
 *
 * Returns how far the whole instrument should sink along its own shaft, which
 * is the caller's job to apply because that transform belongs to the root the
 * caller owns.
 */
export function animateInstrument(
  root: Object3D,
  action: ToolActionType | null,
  engagement: number,
  elapsed: number,
): number {
  const bit = root.getObjectByName("bit");
  const plunger = root.getObjectByName("plunger");
  const jawUpper = root.getObjectByName("jaw_upper");
  const jawLower = root.getObjectByName("jaw_lower");

  // Rest pose first, so switching tools or releasing a gesture never leaves a
  // part stuck mid-motion.
  if (bit) bit.rotation.y = 0;
  if (plunger) plunger.position.y = 0;
  if (jawUpper) jawUpper.rotation.z = 0;
  if (jawLower) jawLower.rotation.z = 0;

  if (!action || engagement <= 0.001) return 0;

  switch (action) {
    case "incise": {
      // The blade sinks in, with a fine judder so a held cut reads as active
      // rather than as a stalled instrument.
      const judder = Math.sin(elapsed * BLADE_JUDDER_RATE) * BLADE_JUDDER * engagement;
      return -(BLADE_PLUNGE * engagement + judder);
    }

    case "drill": {
      if (bit) bit.rotation.y = elapsed * DRILL_SPIN_RATE * engagement;
      return -(BLADE_PLUNGE * 0.6 * engagement);
    }

    case "grasp": {
      // Jaws pivot at the hinge (the generator re-origins them there), so a
      // rotation closes them like real forceps rather than sliding them.
      if (jawUpper) jawUpper.rotation.z = -JAW_CLOSE * engagement;
      if (jawLower) jawLower.rotation.z = JAW_CLOSE * engagement;
      return 0;
    }

    case "place": {
      // Seating a screw: steady rotation about the shaft, plus a slow sink.
      root.rotateY(DRIVER_SEAT_RATE * engagement * 0.016);
      return -(BLADE_PLUNGE * 0.4 * engagement);
    }

    case "inject": {
      if (plunger) plunger.position.y = -PLUNGER_TRAVEL * engagement;
      return 0;
    }

    case "measure":
      // Non-damaging by design (ACTION_LEAVES_MARK), so nothing moves.
      return 0;

    default:
      return 0;
  }
}
