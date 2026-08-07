/**
 * Both assets are vendored locally under public/ (see public/models/README.md)
 * and never fetched from a remote host at runtime. BASE_URL is "./" in a
 * packaged (file://) build and "/" under the Vite dev server — this is the
 * one place that knows these are public/-relative paths.
 */
export const MEDIAPIPE_WASM_BASE = `${import.meta.env.BASE_URL}mediapipe/wasm`;
export const HAND_LANDMARKER_MODEL_URL = `${import.meta.env.BASE_URL}models/hand_landmarker.task`;
