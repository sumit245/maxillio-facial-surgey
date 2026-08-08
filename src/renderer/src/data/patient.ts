import type { Patient } from "../types/patient";
import { generateDentition } from "./generateDentition";

/**
 * Seed patient (patient-model-specification.md §5.1/§7: Cranium/Maxilla/
 * Mandible plus the new facial-feature regions — see §5.1's provenance
 * note on which of these are spec-named vs. a visual-completeness
 * addition). Bounding-sphere centers/radii match the mesh placement in
 * scene/patient/*.tsx (P8) — PatientRoot has no rotation/offset, so local
 * == world coordinates here. Positions are tuned visually against a
 * running render, not derived from real anatomical measurements — same
 * honesty as the original Cranium/Mandible placement.
 */
export const PATIENT: Patient = {
  patientId: "patient-001",
  name: "Training Patient",
  anatomyVersion: "primitive-v2",
  regions: [
    {
      id: "cranium",
      name: "Cranium",
      boundingSphere: { center: [0, 0.32, -0.02], radius: 0.42 },
      selectable: true,
    },
    {
      id: "maxilla",
      name: "Maxilla",
      boundingSphere: { center: [0, 0.06, 0.28], radius: 0.2 },
      selectable: true,
    },
    {
      id: "mandible",
      name: "Mandible",
      boundingSphere: { center: [0, -0.15, 0.18], radius: 0.4 },
      selectable: true,
    },
    {
      id: "left-eye",
      name: "Left Eye",
      boundingSphere: { center: [-0.15, 0.38, 0.28], radius: 0.06 },
      selectable: true,
    },
    {
      id: "right-eye",
      name: "Right Eye",
      boundingSphere: { center: [0.15, 0.38, 0.28], radius: 0.06 },
      selectable: true,
    },
    {
      id: "left-ear",
      name: "Left Ear",
      boundingSphere: { center: [-0.36, 0.28, -0.02], radius: 0.07 },
      selectable: true,
    },
    {
      id: "right-ear",
      name: "Right Ear",
      boundingSphere: { center: [0.36, 0.28, -0.02], radius: 0.07 },
      selectable: true,
    },
    {
      id: "nose",
      name: "Nose",
      boundingSphere: { center: [0, 0.18, 0.45], radius: 0.05 },
      selectable: true,
    },
    {
      id: "lips",
      name: "Lips",
      boundingSphere: { center: [0, 0.02, 0.37], radius: 0.09 },
      selectable: true,
      retractable: true,
    },
  ],
  teeth: generateDentition(),
};
