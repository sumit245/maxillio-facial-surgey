import type { Patient } from "../types/patient";
import { generateDentition } from "./generateDentition";

/**
 * Seed patient (patient-model-specification.md §5.1/§7: Cranium/Maxilla/
 * Mandible plus the new facial-feature regions — see §5.1's provenance
 * note on which of these are spec-named vs. a visual-completeness
 * addition).
 *
 * Bounding spheres are calibrated against the REAL mesh geometry rendered
 * by scene/patient/PatientSkull.tsx and PatientMouth.tsx (human_skull.glb,
 * human_mouth_detailed.glb), not the old hand-authored primitives these
 * meshes replaced (commit 510a000). Each GLB's glTF accessor min/max
 * bounds were read directly (no rendering needed) and pushed through the
 * same POSITION/ROTATION/SCALE each component applies (skull: scale 4,
 * rotation 180° Y, position [0,-0.03,0]; mouth: scale 1.53, position
 * [0,0.065,0.245]):
 *   - cranium: the whole skull mesh's world AABB center/radius.
 *   - maxilla: the skull's front (world +Z), upper region, where the
 *     GLB's own "narrows to a tooth arch at -Z" landmark (see
 *     PatientSkull.tsx's ROTATION comment) lands after rotation.
 *   - mandible/lips: the mouth GLB has no separate jawbone mesh (the
 *     skull excludes the mandible entirely), so these are scoped to the
 *     visible lower-teeth/gum and front-teeth/gum regions of the "teeth"
 *     material's world AABB (roughly x:[-0.12,0.12] y:[-0.14,0.18]
 *     z:[0.15,0.43]) rather than implying a jawbone silhouette that
 *     isn't drawn.
 *   - left/right-eye, left/right-ear, nose: neither GLB has eye/ear/nose
 *     geometry (removed in ea3ad75 "Removed fake organs" and never
 *     replaced with real meshes) — no ground truth exists to calibrate
 *     against. Shifted by the same delta the cranium sphere moved
 *     (old center [0,0.32,-0.02] -> new [0,0.22,-0.02], i.e. y -= 0.10)
 *     so they stay proportionally placed on the now-correctly-positioned
 *     skull instead of floating at the old primitive's location.
 * generateDentition.ts's arch constants were recalibrated the same way
 * against the "teeth" material's world AABB.
 */
export const PATIENT: Patient = {
  patientId: "patient-001",
  name: "Training Patient",
  anatomyVersion: "aligned-v1",
  regions: [
    {
      id: "cranium",
      name: "Cranium",
      boundingSphere: { center: [0, 0.22, -0.02], radius: 0.44 },
      selectable: true,
    },
    {
      id: "maxilla",
      name: "Maxilla",
      boundingSphere: { center: [0, 0.1, 0.34], radius: 0.16 },
      selectable: true,
    },
    {
      id: "mandible",
      name: "Mandible",
      boundingSphere: { center: [0, -0.05, 0.28], radius: 0.13 },
      selectable: true,
    },
    {
      id: "left-eye",
      name: "Left Eye",
      boundingSphere: { center: [-0.15, 0.28, 0.36], radius: 0.06 },
      selectable: true,
    },
    {
      id: "right-eye",
      name: "Right Eye",
      boundingSphere: { center: [0.15, 0.28, 0.36], radius: 0.06 },
      selectable: true,
    },
    {
      id: "left-ear",
      name: "Left Ear",
      boundingSphere: { center: [-0.36, 0.18, -0.02], radius: 0.07 },
      selectable: true,
    },
    {
      id: "right-ear",
      name: "Right Ear",
      boundingSphere: { center: [0.36, 0.18, -0.02], radius: 0.07 },
      selectable: true,
    },
    {
      id: "nose",
      name: "Nose",
      boundingSphere: { center: [0, 0.08, 0.45], radius: 0.05 },
      selectable: true,
    },
    {
      id: "lips",
      name: "Lips",
      boundingSphere: { center: [0, 0.0, 0.42], radius: 0.08 },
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
