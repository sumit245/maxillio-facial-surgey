import type { ReactNode } from "react";
import styles from "./AppShell.module.css";

interface AppShellProps {
  gestureCapture: ReactNode;
  toolPalette: ReactNode;
  contextToolbar: ReactNode;
  workspace: ReactNode;
  statusBar: ReactNode;
}

/**
 * Fixed 4-window layout (design.md / ui-guidelines.md §3): Window 1 (live
 * gesture capture) stacks above Window 2 (tool palette) in the left column,
 * Window 3 (context toolbar) spans the bottom of that same column, Window 4
 * (surgical workspace) fills the right column at full height, and the
 * status bar spans the full width beneath everything. No floating windows,
 * no overlapping panels, nothing hidden.
 */
function AppShell({
  gestureCapture,
  toolPalette,
  contextToolbar,
  workspace,
  statusBar,
}: AppShellProps) {
  return (
    <div className={styles.shell}>
      <div className={styles.gestureColumn}>
        {gestureCapture}
        {toolPalette}
      </div>
      <div className={styles.toolbar}>{contextToolbar}</div>
      <div className={styles.workspace}>{workspace}</div>
      <div className={styles.statusBar}>{statusBar}</div>
    </div>
  );
}

export default AppShell;
