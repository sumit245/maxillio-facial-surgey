import { Suspense } from "react";
import PatientSkull from "./PatientSkull";
import PatientMouth from "./PatientMouth";
import LeftEye from "./LeftEye";
import RightEye from "./RightEye";
import LeftEar from "./LeftEar";
import RightEar from "./RightEar";
import Nose from "./Nose";

/**
 * P8 introduced primitive facial-feature regions; a first real-asset pass
 * replaced Cranium/Maxilla with PatientSkull and added PatientMouth. This
 * pass removes the remaining primitives now that the real meshes cover
 * their job: Mandible.tsx (jawbone), Dentition.tsx (32 tooth boxes/cones —
 * PatientMouth's own "teeth_1" node is unhidden to take over) and Lips.tsx
 * (mouth-opening ring — its retraction color feedback moves into
 * PatientMouth.tsx, tinting the real gum material instead) are deleted.
 * Eyes/ears/nose stay primitive (no soft-tissue equivalent in either
 * asset) and still data-driven from data/patient.ts's PATIENT.regions.
 * Interaction (toolContactState.ts, HandToolProjector.tsx) reads
 * PATIENT.regions/teeth bounding spheres, not these meshes, so none of
 * this touches collision/targeting — visual-only.
 */
function PatientRoot() {
  return (
    <group position={[0, 0, 0]}>
      <Suspense fallback={null}>
        <PatientSkull />
        <PatientMouth />
      </Suspense>
      <LeftEye />
      <RightEye />
      <LeftEar />
      <RightEar />
      <Nose />
    </group>
  );
}

export default PatientRoot;
