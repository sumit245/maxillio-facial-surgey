import type { Procedure, ProcedureDifficulty } from "../../types/procedure";
import { TOOLS } from "../../data/tools";
import styles from "./tool-palette.module.css";

const DIFFICULTY_LABEL: Record<ProcedureDifficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

const DIFFICULTY_CLASS: Record<ProcedureDifficulty, string> = {
  beginner: styles.difficultyBeginner,
  intermediate: styles.difficultyIntermediate,
  advanced: styles.difficultyAdvanced,
};

interface ProcedureCardProps {
  procedure: Procedure;
  selected: boolean;
  onSelect: (id: string) => void;
}

/**
 * Recommended-procedure card for the Procedure tab (ui-guidelines.md §12).
 * Mirrors ToolCard's selection styling but lays out procedure-specific
 * metadata (difficulty, duration, recommended tools) instead of a single
 * icon/shortcut row — no procedure state machine exists yet, so selecting
 * a card only records which procedure is active (see appStore.ts's
 * selectProcedure) and surfaces its recommended tool set; it doesn't
 * auto-equip or restrict tool selection.
 */
function ProcedureCard({ procedure, selected, onSelect }: ProcedureCardProps) {
  const recommendedTools = procedure.recommendedToolIds
    .map((id) => TOOLS.find((tool) => tool.id === id))
    .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));

  const cardClassName = [styles.procedureCard, selected ? styles.cardSelected : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={cardClassName}
      title={procedure.description}
      data-procedure-card-id={procedure.id}
      onClick={() => onSelect(procedure.id)}
    >
      <span className={styles.procedureHeader}>
        <span className={styles.cardName}>{procedure.name}</span>
        <span className={`${styles.difficultyBadge} ${DIFFICULTY_CLASS[procedure.difficulty]}`}>
          {DIFFICULTY_LABEL[procedure.difficulty]}
        </span>
      </span>
      <span className={styles.procedureMeta}>~{procedure.estimatedDuration} min</span>
      <span className={styles.procedureDescription}>{procedure.description}</span>
      {recommendedTools.length > 0 ? (
        <span className={styles.recommendedTools}>
          {recommendedTools.map((tool) => (
            <span key={tool.id} className={styles.toolChip}>
              {tool.name}
            </span>
          ))}
        </span>
      ) : null}
    </button>
  );
}

export default ProcedureCard;
