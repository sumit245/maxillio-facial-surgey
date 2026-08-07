import PanelFrame from "../../layout/PanelFrame";
import Scene from "../../scene/Scene";
import styles from "./workspace.module.css";

function SurgicalWorkspaceWindow() {
  return (
    <PanelFrame title="Surgery Simulation" variant="workspace">
      <div className={styles.canvasHost}>
        <Scene />
      </div>
    </PanelFrame>
  );
}

export default SurgicalWorkspaceWindow;
