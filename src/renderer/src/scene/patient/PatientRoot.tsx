import Cranium from "./Cranium";
import Maxilla from "./Maxilla";
import Mandible from "./Mandible";
import LeftEye from "./LeftEye";
import RightEye from "./RightEye";
import LeftEar from "./LeftEar";
import RightEar from "./RightEar";
import Nose from "./Nose";
import Lips from "./Lips";
import Dentition from "./Dentition";

/**
 * Replaces PatientPlaceholder.tsx's single capsule (O1), then expanded
 * (P8) with the facial-feature regions and dentition added to
 * data/patient.ts (P7) after patient-model-specification.md's §5.1
 * revision — Cranium/Maxilla/Mandible (skeleton), eyes/ears/nose/lips
 * (facial features), and 32 teeth. Matches data/patient.ts's
 * PATIENT.regions + PATIENT.teeth.
 */
function PatientRoot() {
  return (
    <group position={[0, 0, 0]}>
      <Cranium />
      <Maxilla />
      <Mandible />
      <LeftEye />
      <RightEye />
      <LeftEar />
      <RightEar />
      <Nose />
      <Lips />
      <Dentition />
    </group>
  );
}

export default PatientRoot;
