import { Suspense } from "react";
import PatientSkull from "./PatientSkull";
import PatientMouth from "./PatientMouth";

/**
 * The patient is now entirely real scanned/modelled anatomy — every
 * hand-authored primitive that once stood in for it (Cranium, Maxilla,
 * Mandible, Dentition, Lips, eyes, ears, and finally Nose) has been
 * removed. Those primitives were all placed against the *old* primitive
 * cranium sphere, so once real meshes replaced it they no longer sat on
 * any real landmark and read as debris floating around the head.
 *
 * PatientSkull and PatientMouth are aligned to each other by measured
 * anatomy — see the derivation in each file. Interaction
 * (toolContactState.ts, HandToolProjector.tsx) still reads
 * data/patient.ts's PATIENT.regions bounding spheres rather than these
 * meshes, so the collision volumes are NOT yet aligned to this geometry —
 * they still describe the old primitive layout.
 */
function PatientRoot() {
  return (
    <group position={[0, 0, 0]}>
      <Suspense fallback={null}>
        <PatientSkull />
        <PatientMouth />
      </Suspense>
    </group>
  );
}

export default PatientRoot;
