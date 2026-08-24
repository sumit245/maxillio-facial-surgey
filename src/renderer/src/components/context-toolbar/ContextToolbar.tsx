import { useState } from "react";
import PanelFrame from "../../layout/PanelFrame";
import GlobalActions from "./GlobalActions";
import ContextActions from "./ContextActions";
import styles from "./context-toolbar.module.css";

function ContextToolbar() {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <PanelFrame>
      <div className={styles.toolbarWrap}>
        <div className={styles.toolbar}>
          <GlobalActions helpOpen={helpOpen} onToggleHelp={() => setHelpOpen((open) => !open)} />
          <ContextActions />
        </div>
        {helpOpen ? (
          <p className={styles.helpPanel}>
            Zoom/Rotate/Reset Camera drive Window 4 directly. Anatomy Reference opens a
            read-only atlas over Window 4 — viewing only, nothing there can be operated on.
            Undo and Redo are not wired up yet.
          </p>
        ) : null}
      </div>
    </PanelFrame>
  );
}

export default ContextToolbar;
