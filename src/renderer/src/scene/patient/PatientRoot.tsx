import Cranium from "./Cranium";
import Mandible from "./Mandible";

/**
 * Replaces PatientPlaceholder.tsx's single capsule. Composes the initial
 * two focus regions from patient-model-specification.md §7 — Cranium and
 * Mandible — matching data/patient.ts's PATIENT.regions.
 */
function PatientRoot() {
  return (
    <group position={[0, 0, 0]}>
      <Cranium />
      <Mandible />
    </group>
  );
}

export default PatientRoot;
