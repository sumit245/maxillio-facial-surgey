import type { Patient } from "../types/patient";

/**
 * Seed patient (patient-model-specification.md §7: Cranium + Mandible are
 * the initial-focus bones). Bounding-sphere centers/radii match the mesh
 * placement in scene/patient/{Cranium,Mandible}.tsx — PatientRoot has no
 * rotation/offset, so local == world coordinates here.
 */
export const PATIENT: Patient = {
  patientId: "patient-001",
  name: "Training Patient",
  anatomyVersion: "primitive-v1",
  regions: [
    {
      id: "cranium",
      name: "Cranium",
      boundingSphere: { center: [0, 0.32, -0.02], radius: 0.42 },
      selectable: true,
    },
    {
      id: "mandible",
      name: "Mandible",
      boundingSphere: { center: [0, -0.15, 0.18], radius: 0.4 },
      selectable: true,
    },
  ],
};
