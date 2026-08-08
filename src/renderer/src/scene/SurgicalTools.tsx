import { useMemo } from "react";
import { useAppStore } from "../store/appStore";
import { TOOLS } from "../data/tools";

// World units per mm — tunable starting point, not a precise scale. Chosen
// so the seed data's tool sizes (length 45-210mm, width 4-35mm) render
// clearly smaller than the patient regions (~0.3-0.4 world-unit radius)
// while still varying visibly between e.g. a Scalpel and a Surgical Drill.
const TOOL_MM_TO_WORLD = 0.0025;
const MIN_CAPSULE_LENGTH = 0.02;
const DEFAULT_RADIUS = 0.03;
const DEFAULT_LENGTH = 0.15;

/**
 * "Surgical Tools" scene-graph slot (simulation-engine.md §7). Geometry is
 * sized from the SELECTED tool's real length/width (tool-specification.md
 * §6 — these fields existed on the Tool type since M5 but were unused
 * until now) rather than one fixed sphere, so different tools are visibly
 * different sizes. Per-tool-category shapes (scalpel vs drill silhouette)
 * are asset-direction work outside this milestone's scope — a capsule is
 * the one shape used for every tool. Color still swaps on collision here;
 * a fuller contact-state color ramp lands in a later change.
 */
function SurgicalTools() {
  const toolProxyActive = useAppStore((state) => state.toolProxyActive);
  const toolProxyPosition = useAppStore((state) => state.toolProxyPosition);
  const collisionActive = useAppStore((state) => state.collisionActive);
  const selectedToolId = useAppStore((state) => state.selectedToolId);

  const { radius, capsuleLength, gripOffset } = useMemo(() => {
    const tool = TOOLS.find((t) => t.id === selectedToolId);
    if (!tool) {
      return { radius: DEFAULT_RADIUS, capsuleLength: DEFAULT_LENGTH, gripOffset: [0, 0, 0] as const };
    }
    const r = (tool.width * TOOL_MM_TO_WORLD) / 2;
    const len = Math.max(tool.length * TOOL_MM_TO_WORLD - 2 * r, MIN_CAPSULE_LENGTH);
    // gripPoint is {0,0,0} for every seed tool today, so this is a no-op in
    // practice — wired for real so non-zero future data works without
    // touching this file again.
    return { radius: r, capsuleLength: len, gripOffset: [tool.gripPoint.x, tool.gripPoint.y, tool.gripPoint.z] as const };
  }, [selectedToolId]);

  if (!toolProxyActive || !toolProxyPosition) return null;

  const position: [number, number, number] = [
    toolProxyPosition[0] + gripOffset[0],
    toolProxyPosition[1] + gripOffset[1],
    toolProxyPosition[2] + gripOffset[2],
  ];

  const color = collisionActive ? "#ffc107" : "#00bcd4";

  return (
    <mesh position={position}>
      <capsuleGeometry args={[radius, capsuleLength, 6, 12]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={collisionActive ? 0.6 : 0.2}
      />
    </mesh>
  );
}

export default SurgicalTools;
