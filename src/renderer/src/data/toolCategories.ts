import type { ToolCategory } from "../types/tool";

export interface ToolCategoryDef {
  id: ToolCategory;
  label: string;
}

/** ui-guidelines.md §12 — the 12 UI-facing tool categories. */
export const TOOL_CATEGORIES: ToolCategoryDef[] = [
  { id: "Cutting", label: "Cutting" },
  { id: "Holding", label: "Holding" },
  { id: "Bone", label: "Bone" },
  { id: "Implants", label: "Implants" },
  { id: "Medicines", label: "Medicines" },
  { id: "Navigation", label: "Navigation" },
  { id: "Measurements", label: "Measurements" },
  { id: "Annotations", label: "Annotations" },
  { id: "Lighting", label: "Lighting" },
  { id: "Camera", label: "Camera" },
  { id: "Procedure", label: "Procedure" },
  { id: "Utilities", label: "Utilities" },
];
