import {
  Slice,
  Vibrate,
  Hammer,
  Grip,
  Anchor,
  Drill,
  CircleDot,
  Wrench,
  SquarePen,
  PenTool,
  Move,
  Droplet,
  Droplets,
  Ruler,
  Gauge,
  Crosshair,
  Compass,
  Target,
  Eye,
  Syringe,
  Highlighter,
  Pipette,
  Pencil,
  Pill,
  FlaskConical,
  Tag,
  StickyNote,
  Lightbulb,
  Flashlight,
  Lamp,
  Sun,
  Video,
  Aperture,
  Camera,
  type LucideIcon,
} from "lucide-react";
import type { Tool, ToolIconName } from "../../types/tool";
import styles from "./tool-palette.module.css";

const ICONS: Record<ToolIconName, LucideIcon> = {
  Slice,
  Vibrate,
  Hammer,
  Grip,
  Anchor,
  Drill,
  CircleDot,
  Wrench,
  SquarePen,
  PenTool,
  Move,
  Droplet,
  Droplets,
  Ruler,
  Gauge,
  Crosshair,
  Compass,
  Target,
  Eye,
  Syringe,
  Highlighter,
  Pipette,
  Pencil,
  Pill,
  FlaskConical,
  Tag,
  StickyNote,
  Lightbulb,
  Flashlight,
  Lamp,
  Sun,
  Video,
  Aperture,
  Camera,
};

interface ToolCardProps {
  tool: Tool;
  selected: boolean;
  onSelect: (id: string) => void;
  /** Programmatic hover from the gesture pipeline (a hand isn't a real
   * mouse event) — reuses the same visual treatment as CSS :hover. */
  hovered?: boolean;
}

/**
 * ui-guidelines.md §11 (Icon → Name → Shortcut → Availability → Status →
 * Tooltip) and §16 (Inactive=Gray, Hover=Blue, Selected=Green,
 * Unavailable=Dark Gray, Error=Red — hover/inactive handled in CSS,
 * selected/unavailable/error reflected here).
 */
function ToolCard({ tool, selected, onSelect, hovered }: ToolCardProps) {
  const Icon = ICONS[tool.icon];
  const unavailable = tool.availability === "unavailable";
  const errored = tool.status === "error";

  const cardClassName = [
    styles.card,
    selected ? styles.cardSelected : "",
    unavailable ? styles.cardUnavailable : "",
    hovered && !selected && !unavailable ? styles.cardHovered : "",
  ]
    .filter(Boolean)
    .join(" ");

  const dotClassName = [
    styles.statusDot,
    errored ? styles.statusDotError : unavailable ? styles.statusDotUnavailable : selected ? styles.statusDotSelected : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={cardClassName}
      disabled={unavailable}
      title={tool.tooltip}
      data-tool-card-id={tool.id}
      onClick={() => onSelect(tool.id)}
    >
      <span className={styles.icon}>
        <Icon size={18} strokeWidth={1.75} />
      </span>
      <span className={styles.cardBody}>
        <span className={styles.cardName}>{tool.name}</span>
        <span className={styles.cardMeta}>{unavailable ? "Unavailable" : "Available"}</span>
      </span>
      {tool.shortcut ? <span className={styles.shortcut}>{tool.shortcut}</span> : null}
      <span className={dotClassName} />
    </button>
  );
}

export default ToolCard;
