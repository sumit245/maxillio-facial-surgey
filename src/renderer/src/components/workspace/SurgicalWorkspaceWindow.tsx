import PanelFrame from "../../layout/PanelFrame";
import Scene from "../../scene/Scene";
import AnatomyReferencePanel from "./AnatomyReferencePanel";
import { useAppStore } from "../../store/appStore";
import styles from "./workspace.module.css";

function SurgicalWorkspaceWindow() {
  const referencePanelOpen = useAppStore((state) => state.referencePanelOpen);

  return (
    <PanelFrame title="Surgery Simulation" variant="workspace">
      <div className={styles.canvasHost}>
        <Scene />
        {referencePanelOpen ? <AnatomyReferencePanel /> : null}
      </div>
    </PanelFrame>
  );
}

export default SurgicalWorkspaceWindow;
