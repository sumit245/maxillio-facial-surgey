import { TOOLS } from "../data/tools";

// World units per mm — tunable starting point, not a precise scale. Chosen
// so the seed data's tool sizes (length 45-210mm, width 4-35mm) render
// clearly smaller than the patient regions (~0.3-0.4 world-unit radius)
// while still varying visibly between e.g. a Scalpel and a Surgical Drill.
const TOOL_MM_TO_WORLD = 0.0025;
const MIN_CAPSULE_LENGTH = 0.02;
const DEFAULT_RADIUS = 0.03;
const DEFAULT_LENGTH = 0.15;

export interface ToolCapsuleDims {
  radius: number;
  length: number;
  gripOffset: [number, number, number];
}

/**
 * Shared by SurgicalTools.tsx (proxy geometry) and HandToolProjector.tsx
 * (collision radius) so both agree on the same tool's size — a single
 * source of truth rather than two copies of the same mm->world math.
 */
export function getToolCapsuleDims(toolId: string | null): ToolCapsuleDims {
  const tool = toolId ? TOOLS.find((t) => t.id === toolId) : undefined;
  if (!tool) {
    return { radius: DEFAULT_RADIUS, length: DEFAULT_LENGTH, gripOffset: [0, 0, 0] };
  }
  const radius = (tool.width * TOOL_MM_TO_WORLD) / 2;
  const length = Math.max(tool.length * TOOL_MM_TO_WORLD - 2 * radius, MIN_CAPSULE_LENGTH);
  // gripPoint is {0,0,0} for every seed tool today, so this is a no-op in
  // practice — wired for real so non-zero future data works without
  // touching this file again.
  return { radius, length, gripOffset: [tool.gripPoint.x, tool.gripPoint.y, tool.gripPoint.z] };
}
