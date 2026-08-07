import { useMemo, useState } from "react";
import PanelFrame from "../../layout/PanelFrame";
import { TOOLS } from "../../data/tools";
import type { ToolCategory } from "../../types/tool";
import { useAppStore } from "../../store/appStore";
import ToolCategoryTabs from "./ToolCategoryTabs";
import ToolCard from "./ToolCard";
import styles from "./tool-palette.module.css";

function ToolPaletteWindow() {
  const [activeCategory, setActiveCategory] = useState<ToolCategory>("Cutting");
  const selectedToolId = useAppStore((state) => state.selectedToolId);
  const selectTool = useAppStore((state) => state.selectTool);

  const toolsInCategory = useMemo(
    () => TOOLS.filter((tool) => tool.category === activeCategory),
    [activeCategory],
  );

  return (
    <PanelFrame title="Tool Palette">
      <ToolCategoryTabs active={activeCategory} onSelect={setActiveCategory} />
      <div className={styles.cardList}>
        {toolsInCategory.length === 0 ? (
          <p className={styles.emptyState}>No tools in this category yet.</p>
        ) : (
          toolsInCategory.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              selected={tool.id === selectedToolId}
              onSelect={selectTool}
            />
          ))
        )}
      </div>
    </PanelFrame>
  );
}

export default ToolPaletteWindow;
