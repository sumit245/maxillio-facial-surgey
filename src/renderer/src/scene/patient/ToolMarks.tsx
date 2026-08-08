import { useAppStore } from "../../store/appStore";

const MARK_RADIUS = 0.008;

/**
 * interaction-model.md §13's "Touch" interaction — a lightweight, lasting
 * mark left where a Cutting tool actually operated (O5's gating, applied
 * in HandToolProjector.tsx before pushToolMark is called), not real
 * mesh-level cutting/deformation (that's Phase 2's Tissue/Bone Engine).
 * Renders store.toolMarks as tiny spheres; PatientRoot has no offset so
 * these world-space positions line up directly with the anatomy meshes.
 */
function ToolMarks() {
  const toolMarks = useAppStore((state) => state.toolMarks);

  return (
    <group>
      {toolMarks.map((mark) => (
        <mesh key={mark.id} position={mark.position}>
          <sphereGeometry args={[MARK_RADIUS, 8, 6]} />
          <meshStandardMaterial color="#f44336" emissive="#f44336" emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

export default ToolMarks;
