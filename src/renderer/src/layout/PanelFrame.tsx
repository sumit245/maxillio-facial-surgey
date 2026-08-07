import type { PropsWithChildren, ReactNode } from "react";
import styles from "./PanelFrame.module.css";

interface PanelFrameProps {
  title?: ReactNode;
  variant?: "panel" | "workspace";
  className?: string;
}

function PanelFrame({
  title,
  variant = "panel",
  className,
  children,
}: PropsWithChildren<PanelFrameProps>) {
  const panelClassName = [styles.panel, variant === "workspace" ? styles.workspace : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={panelClassName}>
      {title ? <div className={styles.header}>{title}</div> : null}
      <div className={styles.body}>{children}</div>
    </div>
  );
}

export default PanelFrame;
