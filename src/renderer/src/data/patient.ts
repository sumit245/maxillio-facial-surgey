import type { Patient } from "../types/patient";
import { generateDentition } from "./generateDentition";

/**
 * Seed patient (patient-model-specification.md §5.1/§7: Cranium/Maxilla/
 * Mandible plus the new facial-feature regions — see §5.1's provenance
 * note on which of these are spec-named vs. a visual-completeness
 * addition).
 *
 * Bounding spheres are calibrated against the REAL mesh geometry rendered
 * by scene/patient/PatientSkull.tsx and PatientMouth.tsx, in the shared
 * frame of the *_aligned.glb pair (see assetPaths.ts): +Y up, face +Z,
 * world origin at the centre of the maxillary dental arch ON the occlusal
 * plane, both assets at position [0,0,0] under a common scale 4. Values
 * are vertex measurements at that scale, not eyeballed:
 *   - cranium: the whole skull mesh's AABB center, radius = half its
 *     largest dimension.
 *   - maxilla: the skull's alveolar process and hard palate, i.e. every
 *     vertex within y <= 0.12 of the occlusal plane.
 *   - mandible: the SKULL's own mandible was removed from the aligned
 *     asset (it survives as an object in patient_head_aligned.blend), so
 *     the lower jaw is
 *     PatientMouth.tsx's. Scoped to that asset's lower dental arch, which
 *     hangs open — hence the negative y and posterior z.
 *   - lips: the mouth asset's soft tissue anterior of the origin (z > 0);
 *     it spans both lips, so it is tall for an open jaw.
 *   - left/right-eye, nose: read off the aligned skull's own orbits and
 *     piriform aperture from coordinate-gridded orthographic renders —
 *     these now have real bone to sit in, unlike the pre-alignment guesses
 *     that were shifted blindly from the old primitives (ea3ad75 removed
 *     the fake organ meshes and nothing replaced them).
 *   - left/right-ear: the skull has no pinna; placed at the temporal
 *     surface beside the external acoustic meatus, so still an estimate.
 * generateDentition.ts's arch constants were recalibrated the same way
 * against the "teeth" material's vertices.
 */
export const PATIENT: Patient = {
  patientId: "patient-001",
  name: "Training Patient",
  anatomyVersion: "aligned-v2",
  regions: [
    {
      id: "cranium",
      name: "Cranium",
      boundingSphere: { center: [0, 0.366, -0.096], radius: 0.366 },
      selectable: true,
    },
    {
      id: "maxilla",
      name: "Maxilla",
      boundingSphere: { center: [0, 0.06, -0.024], radius: 0.136 },
      selectable: true,
    },
    {
      id: "mandible",
      name: "Mandible",
      boundingSphere: { center: [0, -0.142, -0.081], radius: 0.16 },
      selectable: true,
    },
    {
      id: "left-eye",
      name: "Left Eye",
      boundingSphere: { center: [-0.16, 0.34, 0.07], radius: 0.075 },
      selectable: true,
    },
    {
      id: "right-eye",
      name: "Right Eye",
      boundingSphere: { center: [0.16, 0.34, 0.07], radius: 0.075 },
      selectable: true,
    },
    {
      id: "left-ear",
      name: "Left Ear",
      boundingSphere: { center: [-0.29, 0.27, -0.13], radius: 0.07 },
      selectable: true,
    },
    {
      id: "right-ear",
      name: "Right Ear",
      boundingSphere: { center: [0.29, 0.27, -0.13], radius: 0.07 },
      selectable: true,
    },
    {
      id: "nose",
      name: "Nose",
      boundingSphere: { center: [0, 0.19, 0.11], radius: 0.08 },
      selectable: true,
    },
    {
      id: "lips",
      name: "Lips",
      boundingSphere: { center: [0, -0.036, 0.051], radius: 0.14 },
      selectable: true,
      retractable: true,
    },
  ],
  teeth: generateDentition(),
  conditions: [
    {
      id: "condition-001",
      type: "missing-tooth",
      toothId: "tooth-36", // Lower Left First Molar
      severity: "moderate",
      notes: "Extracted 8 months ago; edentulous ridge, candidate for implant.",
    },
    {
      id: "condition-002",
      type: "infection",
      regionId: "mandible",
      severity: "mild",
      notes: "Localized peri-apical infection, lower left quadrant.",
    },
  ],
};
