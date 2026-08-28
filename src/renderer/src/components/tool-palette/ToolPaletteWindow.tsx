import { useMemo } from "react";
import PanelFrame from "../../layout/PanelFrame";
import { TOOLS } from "../../data/tools";
import { PROCEDURES } from "../../data/procedures";
import { useAppStore } from "../../store/appStore";
import ToolCategoryTabs from "./ToolCategoryTabs";
import ToolCard from "./ToolCard";
import ProcedureCard from "./ProcedureCard";
import { toolEquippedMessage } from "../../scene/toolAction";
import styles from "./tool-palette.module.css";

function ToolPaletteWindow() {
  // In the store rather than local state so the gesture pipeline can switch
  // tabs too (applyIntent's select-tool-category).
  const activeCategory = useAppStore((state) => state.activeToolCategory);
  const setActiveCategory = useAppStore((state) => state.setActiveToolCategory);
  const selectedToolId = useAppStore((state) => state.selectedToolId);
  const selectTool = useAppStore((state) => state.selectTool);
  const selectedProcedureId = useAppStore((state) => state.selectedProcedureId);
  const selectProcedure = useAppStore((state) => state.selectProcedure);
  const pushNotification = useAppStore((state) => state.pushNotification);
  const leftContext = useAppStore((state) => state.hands.left.interactionContext);
  const rightContext = useAppStore((state) => state.hands.right.interactionContext);
  // Either hand can browse the tool palette (interaction-model.md §29 puts
  // this under the left hand's role, but nothing here hard-restricts it —
  // see the plan's note on not hard-gating single-hand actions by side).
  const hoveredToolId =
    (rightContext.kind === "tool-selection" ? rightContext.hoveredToolId : null) ??
    (leftContext.kind === "tool-selection" ? leftContext.hoveredToolId : null);
  const hoveredCategoryId =
    (rightContext.kind === "tool-category-selection" ? rightContext.hoveredCategoryId : null) ??
    (leftContext.kind === "tool-category-selection" ? leftContext.hoveredCategoryId : null);

  const toolsInCategory = useMemo(
    () => TOOLS.filter((tool) => tool.category === activeCategory),
    [activeCategory],
  );

  const handleSelect = (id: string) => {
    selectTool(id);
    const tool = TOOLS.find((t) => t.id === id);
    if (tool) pushNotification(toolEquippedMessage(tool), "success");
  };

  const handleSelectProcedure = (id: string) => {
    selectProcedure(id);
    const procedure = PROCEDURES.find((p) => p.id === id);
    if (procedure) pushNotification(`Procedure Selected: ${procedure.name}`, "success");
  };

  return (
    <PanelFrame title="Tool Palette">
      <ToolCategoryTabs active={activeCategory} hovered={hoveredCategoryId} onSelect={setActiveCategory} />
      <div className={styles.cardList} data-window="tool-palette">
        {activeCategory === "Procedure" ? (
          PROCEDURES.map((procedure) => (
            <ProcedureCard
              key={procedure.id}
              procedure={procedure}
              selected={procedure.id === selectedProcedureId}
              onSelect={handleSelectProcedure}
            />
          ))
        ) : toolsInCategory.length === 0 ? (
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
