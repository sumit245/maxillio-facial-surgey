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
  const pushNotification = useAppStore((state) => state.pushNotification);
  const interactionContext = useAppStore((state) => state.interactionContext);
  const hoveredToolId =
    interactionContext.kind === "tool-selection" ? interactionContext.hoveredToolId : null;

  const toolsInCategory = useMemo(
    () => TOOLS.filter((tool) => tool.category === activeCategory),
    [activeCategory],
  );

  const handleSelect = (id: string) => {
    selectTool(id);
    const tool = TOOLS.find((t) => t.id === id);
    if (tool) pushNotification(`Tool Selected: ${tool.name}`, "success");
  };

  return (
    <PanelFrame title="Tool Palette">
      <ToolCategoryTabs active={activeCategory} onSelect={setActiveCategory} />
      <div className={styles.cardList} data-window="tool-palette">
        {toolsInCategory.length === 0 ? (
          <p className={styles.emptyState}>No tools in this category yet.</p>
        ) : (
          toolsInCategory.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              selected={tool.id === selectedToolId}
              hovered={tool.id === hoveredToolId}
              onSelect={handleSelect}
            />
          ))
        )}
      </div>
    </PanelFrame>
  );
}

export default ToolPaletteWindow;
