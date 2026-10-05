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
 *
 * The *_aligned.glb pair replaces the raw human_skull.glb / human_mouth_
 * detailed.glb, whose originals live in assets_maxila/ (outside public/, so
 * they are not bundled into the app). They were co-registered in Blender so
 * they share ONE world frame: +Y up, face toward +Z, life-size in metres,
 * origin at the centre of the maxillary dental arch on the occlusal plane.
 * Both therefore load at position [0,0,0] rotation [0,0,0] and only need a
 * shared stylisation scale. The skull's own mandible was split off and
 * discarded because the mouth asset supplies an open lower jaw; keeping both
 * gave the patient two mandibles. Re-exportable from patient_head_aligned
 * .blend, which retains it as a separate object, if a closed jaw is ever
 * wanted.
 */
export const SKULL_MODEL_URL = `${import.meta.env.BASE_URL}models/patient/human_skull_aligned.glb`;
export const MOUTH_MODEL_URL = `${import.meta.env.BASE_URL}models/patient/human_mouth_detailed_aligned.glb`;

/**
 * Surgical instrument archetypes (scene/SurgicalTools.tsx). Unlike the patient
 * assets these are generated, not sourced: tools/generate-instruments.py builds
 * them headlessly in Blender and is re-runnable, so edit that script rather
 * than the .glb.
 *
 * ONE file holding all eight archetypes as named root nodes, rather than eight
 * files — a single preload means switching tools is instant instead of
 * hitching on a fetch, and the whole thing is ~194 KB.
 */
export const INSTRUMENTS_MODEL_URL = `${import.meta.env.BASE_URL}models/tools/instruments.glb`;
