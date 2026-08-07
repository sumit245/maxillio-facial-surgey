import { TOOL_CATEGORIES } from "../../data/toolCategories";
import type { ToolCategory } from "../../types/tool";
import styles from "./tool-palette.module.css";

interface ToolCategoryTabsProps {
  active: ToolCategory;
  onSelect: (category: ToolCategory) => void;
}

function ToolCategoryTabs({ active, onSelect }: ToolCategoryTabsProps) {
  return (
    <div className={styles.tabs}>
      {TOOL_CATEGORIES.map((category) => (
        <button
          key={category.id}
          type="button"
          className={`${styles.tab} ${category.id === active ? styles.tabActive : ""}`}
          onClick={() => onSelect(category.id)}
        >
          {category.label}
        </button>
      ))}
    </div>
  );
}

export default ToolCategoryTabs;
