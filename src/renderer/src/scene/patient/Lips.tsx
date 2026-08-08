import { useAppStore } from "../../store/appStore";

const BASE_COLOR = "#9a8070";
// ui-guidelines.md §8's Warning color — retraction is a real, visible
// state change worth calling attention to, matching the palette's
// existing "something is actively happening here" convention.
const RETRACTED_COLOR = "#ffc107";

/**
 * A genuine ring around the mouth opening — torusGeometry with a real
 * hole, not squashed flat into a solid blob. Matches Orbicularis Oris's
 * real sphincter-muscle shape (patient-model-specification.md §5.1/§9),
 * positioned so the opening sits over the Maxilla/Mandible boundary. No
 * rotation needed — a torus's default orientation already lies in the
 * XY-plane, facing the camera.
 *
 * Reads appStore.retractedRegions.lips (set by HandToolProjector.tsx's
 * off-hand retraction pass, P9) and tints amber while retracted — a
 * visual-only signal, since there's no soft-tissue mesh here to actually
 * deform (that's Phase 2's Tissue Engine).
 */
function Lips() {
  const retracted = useAppStore((state) => state.retractedRegions.lips ?? false);
  const color = retracted ? RETRACTED_COLOR : BASE_COLOR;

  return (
    <mesh position={[0, 0.02, 0.37]} castShadow receiveShadow>
      <torusGeometry args={[0.08, 0.025, 10, 20]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={retracted ? 0.4 : 0} roughness={0.5} metalness={0.05} />
    </mesh>
  );
}

export default Lips;
