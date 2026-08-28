import { Quaternion, Vector3 } from "three";
import type { Landmark } from "../gesture/types";

const WRIST_LANDMARK = 0;
const MIDDLE_MCP_LANDMARK = 9;

/**
 * Fixed tilt of the shaft away from the view axis, radians. A single RGB
 * camera (interaction-model.md §8) gives no depth, so this cannot be measured
 * from the hand — it is assumed, chosen so the handle rises toward the viewer
 * and the tip meets tissue at a plausible working angle rather than pointing
 * straight at the camera.
 */
const WORKING_TILT = Math.PI * 0.31; // ~56 degrees

/** Instruments are authored shaft-along-+Y (tools/generate-instruments.py). */
const MODEL_AXIS = new Vector3(0, 1, 0);

const shaft = new Vector3();

/**
 * Builds the instrument's world orientation from the hand's roll plus a fixed
 * working tilt.
 *
 * Roll is the wrist(0) -> middle-MCP(9) angle, the same measurement
 * useWristRotationTracking already derives; landmarks arrive pre-mirrored from
 * mirrorDetections, so the angle is already in the orientation the user sees.
 *
 * The shaft is composed in CAMERA space and then rotated into world space, so
 * "roll" always means roll about the view axis no matter where the camera has
 * been orbited to. Composing it in world space instead would make the
 * instrument appear to tumble when the camera moved, even with a still hand.
 *
 * Writes into `out` — this runs every frame, so it must not allocate.
 */
export function deriveToolQuaternion(
  landmarks: Landmark[] | null,
  cameraQuaternion: Quaternion,
  out: Quaternion,
): Quaternion {
  let roll = 0;
  if (landmarks) {
    const wrist = landmarks[WRIST_LANDMARK];
    const middleMcp = landmarks[MIDDLE_MCP_LANDMARK];
    if (wrist && middleMcp) {
      // Landmark y grows downward (image convention) while camera-space y
      // grows upward, hence the negation.
      roll = Math.atan2(-(middleMcp.y - wrist.y), middleMcp.x - wrist.x) + Math.PI / 2;
    }
  }

  // Tip -> handle in camera space: +z is toward the viewer, so the handle
  // leans out of the screen while the tip stays planted in the tissue.
  const lateral = Math.sin(WORKING_TILT);
  shaft.set(lateral * Math.sin(roll), lateral * Math.cos(roll), Math.cos(WORKING_TILT));

  shaft.applyQuaternion(cameraQuaternion).normalize();
  return out.setFromUnitVectors(MODEL_AXIS, shaft);
}
