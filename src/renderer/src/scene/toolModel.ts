import { TOOLS } from "../data/tools";
import type { ToolCategory } from "../types/tool";

/** The eight instrument shapes in public/models/tools/instruments.glb, one
 *  named root node each (tools/generate-instruments.py). */
export type InstrumentArchetype =
  | "blade"
  | "rotary"
  | "forceps"
  | "syringe"
  | "driver"
  | "probe"
  | "retractor"
  | "generic";

export interface ToolModelSpec {
  archetype: InstrumentArchetype;
  /**
   * Uniform scale factor — also the instrument's world length, since the GLB
   * is authored exactly 1.0 long.
   *
   * Uniform, NOT length-on-Y and width-on-XZ. The archetypes are normalised by
   * length, so their lateral dimensions are already expressed as a fraction of
   * that length (a scalpel blade is ~0.035 of its own length across). Scaling
   * those laterally by the tool's world width again would compound the two and
   * render the scalpel 0.0007 units thick — invisible. Scaling uniformly keeps
   * the modelled proportions, which is the whole reason for using modelled
   * archetypes, and lands within ~10% of each tool's real width anyway.
   */
  scale: number;
}

// Same mm->world factor toolGeometry.ts uses for the collision capsule, so the
// instrument you see and the sphere that collides stay the same size.
const TOOL_MM_TO_WORLD = 0.0025;

// Floors for the six tools carrying length: 0, width: 0 in the seed data
// (overhead-light, headlamp, spot-light, ambient-light, surgical-loupes,
// camera-bookmark). They previously rendered as a zero-radius capsule — i.e.
// invisible. A visible fallback is better than a tool that silently isn't there.
const MIN_LENGTH = 0.12;
const DEFAULT_LENGTH = 0.15;

/**
 * Category defaults, mirroring how toolAction.ts maps TOOL_CATEGORY_ACTION —
 * the archetype a tool renders as and the action it performs are two views of
 * the same grouping, so they are keyed the same way. Categories absent here
 * fall through to "generic".
 */
const CATEGORY_ARCHETYPE: Partial<Record<ToolCategory, InstrumentArchetype>> = {
  Cutting: "blade",
  Bone: "rotary",
  Holding: "forceps",
  Medicines: "syringe",
  Implants: "driver",
  Measurements: "probe",
};

const ARCHETYPE_IDS = new Set<string>([
  "blade",
  "rotary",
  "forceps",
  "syringe",
  "driver",
  "probe",
  "retractor",
  "generic",
]);

function isArchetype(value: string): value is InstrumentArchetype {
  return ARCHETYPE_IDS.has(value);
}

/**
 * Resolves which instrument model a tool renders as, and at what size.
 *
 * Resolution order: the tool's own `model` field (types/tool.ts reserved it as
 * "future: path to 3D asset"; it now holds an archetype name, letting a single
 * tool opt out of its category default — e.g. a bone saw is Cutting but reads
 * better as a blade with different proportions) -> the category default ->
 * "generic".
 *
 * Deliberately separate from toolGeometry.getToolCapsuleDims, which
 * HandToolProjector uses as the COLLISION radius. Changing that would retune
 * interaction behaviour that already works, so rendering size lives here and
 * collision size stays there.
 */
export function getToolModelSpec(toolId: string | null): ToolModelSpec {
  const tool = toolId ? TOOLS.find((t) => t.id === toolId) : undefined;
  if (!tool) {
    return { archetype: "generic", scale: DEFAULT_LENGTH };
  }

  const override = tool.model;
  const archetype: InstrumentArchetype =
    override && isArchetype(override) ? override : (CATEGORY_ARCHETYPE[tool.category] ?? "generic");

  return {
    archetype,
    scale: Math.max(tool.length * TOOL_MM_TO_WORLD, MIN_LENGTH),
  };
}
