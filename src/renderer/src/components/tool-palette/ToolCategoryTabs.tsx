import { TOOL_CATEGORIES } from "../../data/toolCategories";
import type { ToolCategory } from "../../types/tool";
import styles from "./tool-palette.module.css";

interface ToolCategoryTabsProps {
  active: ToolCategory;
  /** Programmatic hover from the gesture pipeline (a hand isn't a real
   *  mouse event) — mirrors ToolCard's `hovered`. */
  hovered?: ToolCategory | null;
  onSelect: (category: ToolCategory) => void;
}

/**
 * The tabs carry their own `data-window="tool-categories"` region rather
 * than living inside the palette's: they're a sibling of the card list, so
 * the palette's rect doesn't cover them. Without a region of their own a
 * hand could only ever reach the tools inside whichever category was last
 * picked with a mouse.
 */
function ToolCategoryTabs({ active, hovered, onSelect }: ToolCategoryTabsProps) {
  return (
    <div className={styles.tabs} data-window="tool-categories">
      {TOOL_CATEGORIES.map((category) => {
        const isActive = category.id === active;
        const className = [styles.tab, isActive ? styles.tabActive : "", !isActive && hovered === category.id ? styles.tabHovered : ""]
          .filter(Boolean)
          .join(" ");
        return (
          <button
            key={category.id}
            type="button"
            className={className}
            data-tool-category-id={category.id}
            onClick={() => onSelect(category.id)}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}

export default ToolCategoryTabs;
