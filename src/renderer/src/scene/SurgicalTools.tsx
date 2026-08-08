import { useMemo } from "react";
import { useAppStore } from "../store/appStore";
import { getToolCapsuleDims } from "./toolGeometry";
import type { ToolContactState } from "./toolContactState";

// ui-guidelines.md §8 palette — Active Gesture cyan through to Error red,
// used here as a severity ramp across the contact lifecycle rather than
// a plain touch/no-touch swap.
const CONTACT_STATE_STYLE: Record<ToolContactState, { color: string; emissiveIntensity: number }> = {
  idle: { color: "#00bcd4", emissiveIntensity: 0.2 },
  approaching: { color: "#00bcd4", emissiveIntensity: 0.35 },
  hovering: { color: "#4caf50", emissiveIntensity: 0.4 },
  contact: { color: "#ffc107", emissiveIntensity: 0.6 },
  operating: { color: "#f44336", emissiveIntensity: 0.8 },
  leaving: { color: "#ffc107", emissiveIntensity: 0.4 },
};

/**
 * "Surgical Tools" scene-graph slot (simulation-engine.md §7). Geometry is
 * sized from the SELECTED tool's real length/width (tool-specification.md
 * §6 — these fields existed on the Tool type since M5 but were unused
 * until now) rather than one fixed sphere, so different tools are visibly
 * different sizes. Per-tool-category shapes (scalpel vs drill silhouette)
 * are asset-direction work outside this milestone's scope — a capsule is
 * the one shape used for every tool. Color follows toolContactState.ts's
 * Approaching->Hovering->Contact->Operating->Leaving lifecycle (O4) rather
 * than a plain touch/no-touch swap.
 */
function SurgicalTools() {
  const toolProxyActive = useAppStore((state) => state.toolProxyActive);
  const toolProxyPosition = useAppStore((state) => state.toolProxyPosition);
  const toolContactState = useAppStore((state) => state.toolContactState);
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

  const { color, emissiveIntensity } = CONTACT_STATE_STYLE[toolContactState];

  return (
    <mesh position={position}>
      <capsuleGeometry args={[radius, capsuleLength, 6, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={emissiveIntensity} />
    </mesh>
  );
}

export default SurgicalTools;
