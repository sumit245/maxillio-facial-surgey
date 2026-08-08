import { useMemo } from "react";
import { useAppStore } from "../store/appStore";
import { getToolCapsuleDims } from "./toolGeometry";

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

  const { radius, length: capsuleLength, gripOffset } = useMemo(
    () => getToolCapsuleDims(selectedToolId),
    [selectedToolId],
  );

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
