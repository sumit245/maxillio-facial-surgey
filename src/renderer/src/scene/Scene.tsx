import { Canvas } from "@react-three/fiber";
import CameraRig from "./CameraRig";
import SceneLights from "./SceneLights";
import ReferenceGrid from "./ReferenceGrid";
import PatientRoot from "./patient/PatientRoot";
import ToolMarks from "./patient/ToolMarks";
import SurgicalTools from "./SurgicalTools";
import HandToolProjector from "./HandToolProjector";
import FrameRateProbe from "./FrameRateProbe";

/**
 * Window 4's scene graph root. Mirrors simulation-engine.md §7:
 *   Scene
 *   ├── Camera            → CameraRig
 *   ├── Lights            → SceneLights
 *   ├── Patient            → PatientRoot (real skull + mouth meshes, primitive mandible/eyes/ears/nose/lips/dentition — see PatientRoot.tsx)
 *   │                        + ToolMarks (persistent marks from Cutting-tool operation, O5)
 *   ├── Surgical Tools     → SurgicalTools (hand-driven proxy) + HandToolProjector (projection/collision, renders nothing)
 *   ├── Measurements       → (future — not built this milestone)
 *   ├── Annotations        → (future — not built this milestone)
 *   └── Helpers            → ReferenceGrid
 * Kept as a flat composition of real components today; no generic
 * scene-node abstraction is introduced ahead of actual requirements.
 */
function Scene() {
  return (
    <Canvas shadows gl={{ antialias: true }} style={{ background: "#242424" }}>
      <CameraRig />
      <SceneLights />
      <PatientRoot />
      <ToolMarks />
      <SurgicalTools />
      <HandToolProjector />
      <ReferenceGrid />
      <FrameRateProbe />
    </Canvas>
  );
}

export default Scene;
