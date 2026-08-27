import { useAppStore } from "../../store/appStore";
import { TOOLS } from "../../data/tools";
import { ACTION_MARK_COLOR, getToolActionType } from "../toolAction";

const MARK_RADIUS = 0.008;
const DEFAULT_MARK_COLOR = "#f44336";

/**
 * interaction-model.md §13's "Touch" interaction — a lightweight, lasting
 * mark left where a tool actually operated (O5's gating, applied in
 * HandToolProjector.tsx before pushToolMark is called), not real
 * mesh-level cutting/deformation (that's Phase 2's Tissue/Bone Engine).
 * Renders store.toolMarks as tiny spheres; PatientRoot has no offset so
 * these world-space positions line up directly with the anatomy meshes.
 * Color is derived per-mark from the tool that made it (toolAction.ts) so
 * incisions/drilling/implant placement/injection read as visibly different
 * kinds of contact rather than one undifferentiated red dot.
 */
function ToolMarks() {
  const toolMarks = useAppStore((state) => state.toolMarks);

  return (
    <group>
      {toolMarks.map((mark) => {
        const tool = TOOLS.find((t) => t.id === mark.toolId);
        const actionType = getToolActionType(tool);
        const color = actionType ? ACTION_MARK_COLOR[actionType] : DEFAULT_MARK_COLOR;
        return (
          <mesh key={mark.id} position={mark.position}>
            <sphereGeometry args={[MARK_RADIUS, 8, 6]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
          </mesh>
        );
      })}
    </group>
  );
}

export default ToolMarks;
