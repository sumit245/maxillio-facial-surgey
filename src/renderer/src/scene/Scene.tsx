import { Canvas } from "@react-three/fiber";
import CameraRig from "./CameraRig";
import SceneLights from "./SceneLights";
import ReferenceGrid from "./ReferenceGrid";
import PatientRoot from "./patient/PatientRoot";
import PatientTransformGroup from "./patient/PatientTransformGroup";
import ToolMarks from "./patient/ToolMarks";
import SurgicalTools from "./SurgicalTools";
import HandToolProjector from "./HandToolProjector";
import FrameRateProbe from "./FrameRateProbe";

/**
 * Window 4's scene graph root. Mirrors simulation-engine.md §7:
 *   Scene
 *   ├── Camera            → CameraRig
 *   ├── Lights            → SceneLights
 *   ├── Patient            → PatientTransformGroup (hand-driven placement) wrapping
 *   │                        PatientRoot (real skull + mouth meshes — see PatientRoot.tsx)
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
      {/* Marks live under the same transform as the anatomy so they travel
          with it, but stay OUTSIDE PatientRoot's <Suspense> — nesting them
          there would make every mark disappear whenever a model reloads. */}
      <PatientTransformGroup>
        <PatientRoot />
        <ToolMarks />
      </PatientTransformGroup>
      <SurgicalTools />
      <HandToolProjector />
      <ReferenceGrid />
      <FrameRateProbe />
    </Canvas>
  );
}

export default Scene;
