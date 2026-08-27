export type ToolId = string;

export type ToolCategory =
  | "Cutting"
  | "Holding"
  | "Bone"
  | "Implants"
  | "Medicines"
  | "Navigation"
  | "Measurements"
  | "Annotations"
  | "Lighting"
  | "Camera"
  | "Procedure"
  | "Utilities";

/** tool-specification.md §10 */
export type PrecisionLevel = "standard" | "fine" | "microsurgical";

export type ToolAvailability = "available" | "unavailable";

/** tool-specification.md §8 */
export type ToolState =
  | "inactive"
  | "available"
  | "hovered"
  | "selected"
  | "equipped"
  | "active"
  | "contact"
  | "operating"
  | "disabled"
  | "error";

export interface GripPoint {
  x: number;
  y: number;
  z: number;
}

/** One of the icon names mapped to a component in ToolCard.tsx. */
export type ToolIconName =
  | "Slice"
  | "Vibrate"
  | "Hammer"
  | "Grip"
  | "Anchor"
  | "Drill"
  | "CircleDot"
  | "Wrench"
  | "SquarePen"
  | "PenTool"
  | "Move"
  | "Droplet"
  | "Droplets"
  | "Ruler"
  | "Gauge"
  | "Crosshair"
  | "Compass"
  | "Target"
  | "Eye"
  | "Syringe"
  | "Highlighter"
  | "Pipette"
  | "Pencil"
  | "Pill"
  | "FlaskConical"
  | "Tag"
  | "StickyNote"
  | "Lightbulb"
  | "Flashlight"
  | "Lamp"
  | "Sun"
  | "Video"
  | "Aperture"
  | "Camera";

export interface Tool {
  // Identity (tool-specification.md §6 "Common Tool Properties")
  id: ToolId;
  name: string;
  category: ToolCategory;
  icon: ToolIconName;
  model?: string; // future: path to 3D asset
  weight: number; // grams
  length: number; // mm
  width: number; // mm
  precision: PrecisionLevel;
  gripPoint: GripPoint;
  activeState: "selected" | "unselected";

  // UI-facing (ui-guidelines.md §11 "Every tool card contains")
  shortcut?: string;
  availability: ToolAvailability;
  status: ToolState;
  tooltip: string;

  // Reserved for future modules
  metadata?: {
    surgicalPurpose?: string;
    supportedProcedures?: string[];
    sterility?: "sterile" | "non-sterile";
    version?: string;
  };
}
