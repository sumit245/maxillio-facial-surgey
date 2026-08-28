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
      {/* data-window lets useInteractionContext find THIS canvas. A bare
          querySelector("canvas") returned the gesture panel's skeleton
          overlay instead, since Window 1 renders first. */}
      <div className={styles.canvasHost} data-window="workspace">
        <Scene />
        {referencePanelOpen ? <AnatomyReferencePanel /> : null}
        {treatmentPanelOpen ? <TreatmentRecommendationPanel /> : null}
      </div>
    </PanelFrame>
  );
}

export default SurgicalWorkspaceWindow;
