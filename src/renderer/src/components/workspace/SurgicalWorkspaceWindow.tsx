import PanelFrame from "../../layout/PanelFrame";
import Scene from "../../scene/Scene";
import AnatomyReferencePanel from "./AnatomyReferencePanel";
import TreatmentRecommendationPanel from "./TreatmentRecommendationPanel";
import { useAppStore } from "../../store/appStore";
import styles from "./workspace.module.css";

function SurgicalWorkspaceWindow() {
  const referencePanelOpen = useAppStore((state) => state.referencePanelOpen);
  const treatmentPanelOpen = useAppStore((state) => state.treatmentPanelOpen);

  return (
    <PanelFrame title="Surgery Simulation" variant="workspace">
      <div className={styles.canvasHost}>
        <Scene />
        {referencePanelOpen ? <AnatomyReferencePanel /> : null}
        {treatmentPanelOpen ? <TreatmentRecommendationPanel /> : null}
      </div>
    </PanelFrame>
  );
}

export default SurgicalWorkspaceWindow;
