import type { ReactNode } from "react";
import styles from "./status-bar.module.css";

interface StatusItemProps {
  label: string;
  children: ReactNode;
  muted?: boolean;
}

function StatusItem({ label, children, muted }: StatusItemProps) {
  return (
    <div className={styles.item}>
      <span className={styles.label}>{label}</span>
      <span className={muted ? styles.valueMuted : styles.value}>{children}</span>
    </div>
  );
}

export default StatusItem;
