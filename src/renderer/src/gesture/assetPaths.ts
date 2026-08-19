/**
 * Both assets are vendored locally under public/ (see public/models/README.md)
 * and never fetched from a remote host at runtime. BASE_URL is "./" in a
 * packaged (file://) build and "/" under the Vite dev server — this is the
 * one place that knows these are public/-relative paths.
 */
export const MEDIAPIPE_WASM_BASE = `${import.meta.env.BASE_URL}mediapipe/wasm`;
export const HAND_LANDMARKER_MODEL_URL = `${import.meta.env.BASE_URL}models/hand_landmarker.task`;

/**
 * Patient anatomy meshes (scene/patient/PatientSkull.tsx,
 * PatientMouth.tsx) — same vendored-locally, BASE_URL-relative convention
 * as the MediaPipe assets above. Optimized (gltf-transform: simplified,
 * textures resized/webp) copies of the originals in assets_maxila/.
 */
export const SKULL_MODEL_URL = `${import.meta.env.BASE_URL}models/patient/human_skull.glb`;
export const MOUTH_MODEL_URL = `${import.meta.env.BASE_URL}models/patient/human_mouth_detailed.glb`;
