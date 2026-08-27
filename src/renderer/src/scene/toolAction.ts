import type { Tool, ToolCategory } from "../types/tool";

/**
 * tool-specification.md §22's Tool Interaction Matrix (Cut/Drill/Hold/
 * Measure/Retract/Inject) — the verb a tool performs on contact. Categories
 * with no physical anatomy-contact meaning (Navigation, Annotations,
 * Lighting, Camera, Procedure, Utilities) are intentionally absent: they
 * never reach "operating" in HandToolProjector.tsx.
 */
export type ToolActionType = "incise" | "drill" | "grasp" | "place" | "inject" | "measure";

export const TOOL_CATEGORY_ACTION: Partial<Record<ToolCategory, ToolActionType>> = {
  Cutting: "incise",
  Bone: "drill",
  Holding: "grasp",
  Implants: "place",
  Medicines: "inject",
  Measurements: "measure",
};

export const ACTION_LABEL: Record<ToolActionType, string> = {
  incise: "Incising",
  drill: "Drilling",
  grasp: "Grasping",
  place: "Placing",
  inject: "Injecting",
  measure: "Measuring",
};

/** Actions that represent tissue/bone damage leave a persistent mark
 * (ToolMarks.tsx); grasping and measuring don't alter anatomy. */
export const ACTION_LEAVES_MARK: Record<ToolActionType, boolean> = {
  incise: true,
  drill: true,
  place: true,
  inject: true,
  grasp: false,
  measure: false,
};

// ui-guidelines.md §8 palette, one distinct hue per action so marks read as
// different kinds of contact rather than one undifferentiated "damage" dot.
export const ACTION_MARK_COLOR: Record<ToolActionType, string> = {
  incise: "#f44336",
  drill: "#ff9800",
  place: "#4caf50",
  inject: "#9c27b0",
  grasp: "#00bcd4",
  measure: "#00bcd4",
};

export function getToolActionType(tool: Tool | undefined): ToolActionType | null {
  if (!tool) return null;
  return TOOL_CATEGORY_ACTION[tool.category] ?? null;
}

export function toolEquippedMessage(tool: Tool): string {
  return `${tool.name} equipped — pinch or make a fist over the patient to use it`;
}
