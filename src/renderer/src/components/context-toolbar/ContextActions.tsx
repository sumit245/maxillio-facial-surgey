import { useAppStore } from "../../store/appStore";
import { TOOLS } from "../../data/tools";
import styles from "./context-toolbar.module.css";

interface ContextField {
  label: string;
  value: string;
}

/**
 * ui-guidelines.md §4 "Window 3" examples — per-tool parameters. Only a
 * few worked examples exist; every other tool shows no context actions
 * yet rather than fabricated parameters.
 */
const CONTEXT_FIELDS: Record<string, ContextField[]> = {
  scalpel: [
    { label: "Blade Size", value: "#15" },
    { label: "Incision Depth", value: "2.0 mm" },
    { label: "Precision Mode", value: "Fine" },
  ],
  "surgical-drill": [
    { label: "Drill Speed", value: "800 rpm" },
    { label: "Drill Diameter", value: "2.5 mm" },
    { label: "Bone Depth", value: "8.0 mm" },
  ],
  "needle-holder": [
    { label: "Needle Type", value: "3/8 Circle" },
    { label: "Suture Material", value: "Vicryl 4-0" },
  ],
};

function ContextActions() {
  const selectedToolId = useAppStore((state) => state.selectedToolId);
  const selectedTool = TOOLS.find((tool) => tool.id === selectedToolId);
  const fields = selectedToolId ? CONTEXT_FIELDS[selectedToolId] : undefined;

  if (!selectedTool) {
    return <span className={styles.contextEmpty}>No tool selected</span>;
  }

  if (!fields) {
    return <span className={styles.contextEmpty}>No context actions for {selectedTool.name}</span>;
  }

  return (
    <div className={styles.contextActions}>
      {fields.map((field) => (
        <div key={field.label} className={styles.contextField}>
          <span className={styles.contextLabel}>{field.label}</span>
          <span className={styles.contextValue}>{field.value}</span>
        </div>
      ))}
    </div>
  );
}

export default ContextActions;
