import { useMemo } from "react";
import { Quaternion, Vector3 } from "three";
import { useAppStore } from "../../store/appStore";
import { TOOLS } from "../../data/tools";
import { ACTION_MARK_COLOR, getToolActionType, type ToolActionType } from "../toolAction";

const MARK_RADIUS = 0.008;
const DEFAULT_MARK_COLOR = "#f44336";

/** Actions that carve along a path, so consecutive marks should be joined into
 *  one continuous stroke. An injection or an implant is a point event and is
 *  left as a discrete mark. */
const ACTION_DRAWS_STROKE: Partial<Record<ToolActionType, boolean>> = {
  incise: true,
  drill: true,
};

// Marks are pushed at most every 80ms (HandToolProjector's MARK_THROTTLE_MS),
// so consecutive marks in one continuous drag land well inside this. A longer
// pause means the surgeon lifted and started a new cut.
const MAX_LINK_GAP_MS = 260;
// And a jump further than this is a new cut somewhere else, not a stroke —
// without it, lifting and re-engaging across the mouth would draw a long line
// through tissue that was never touched.
const MAX_LINK_DISTANCE = 0.09;

const SEGMENT_AXIS = new Vector3(0, 1, 0);

interface Stroke {
  key: string;
  position: [number, number, number];
  quaternion: [number, number, number, number];
  length: number;
  color: string;
}

/**
 * interaction-model.md §13's "Touch" interaction — a lightweight, lasting
 * record of where a tool actually operated (O5's gating, applied in
 * HandToolProjector.tsx before pushToolMark is called), not real mesh-level
 * cutting/deformation (that's Phase 2's Tissue/Bone Engine).
 *
 * Positions are PATIENT-LOCAL and this renders inside PatientTransformGroup,
 * so marks travel with the anatomy when the patient is rotated or moved.
 *
 * Cutting tools additionally get a connecting segment between consecutive
 * marks, so a dragged incision reads as one continuous cut rather than the
 * dotted line the 80ms throttle would otherwise produce. This is purely a
 * rendering concern — ToolMark, the session format and the 200-mark cap are
 * all untouched, so saved sessions keep loading unchanged.
 */
function ToolMarks() {
  const toolMarks = useAppStore((state) => state.toolMarks);

  const strokes = useMemo(() => {
    const result: Stroke[] = [];
    const start = new Vector3();
    const end = new Vector3();
    const direction = new Vector3();
    const quaternion = new Quaternion();

    for (let i = 1; i < toolMarks.length; i++) {
      const previous = toolMarks[i - 1];
      const current = toolMarks[i];

      if (previous.toolId !== current.toolId || previous.regionId !== current.regionId) continue;
      if (current.timestamp - previous.timestamp > MAX_LINK_GAP_MS) continue;

      const actionType = getToolActionType(TOOLS.find((t) => t.id === current.toolId));
      if (!actionType || !ACTION_DRAWS_STROKE[actionType]) continue;

      start.set(...previous.position);
      end.set(...current.position);
      const length = start.distanceTo(end);
      if (length < 1e-5 || length > MAX_LINK_DISTANCE) continue;

      direction.subVectors(end, start).normalize();
      quaternion.setFromUnitVectors(SEGMENT_AXIS, direction);

      result.push({
        key: `${previous.id}->${current.id}`,
        position: [(start.x + end.x) / 2, (start.y + end.y) / 2, (start.z + end.z) / 2],
        quaternion: [quaternion.x, quaternion.y, quaternion.z, quaternion.w],
        length,
        color: ACTION_MARK_COLOR[actionType],
      });
    }
    return result;
  }, [toolMarks]);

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
      {strokes.map((stroke) => (
        <mesh key={stroke.key} position={stroke.position} quaternion={stroke.quaternion}>
          {/* Slightly thinner than the end caps so the stroke reads as a cut
              channel rather than a tube laid on the surface. */}
          <cylinderGeometry args={[MARK_RADIUS * 0.75, MARK_RADIUS * 0.75, stroke.length, 6, 1]} />
          <meshStandardMaterial
            color={stroke.color}
            emissive={stroke.color}
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

export default ToolMarks;
