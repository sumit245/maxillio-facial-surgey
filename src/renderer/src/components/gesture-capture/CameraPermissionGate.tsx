import type { PropsWithChildren } from "react";
import type { CameraStatus } from "../../camera/types";
import styles from "./gesture-capture.module.css";

interface CameraPermissionGateProps {
  status: CameraStatus;
  error: string | null;
  onRetry: () => void;
}

function CameraPermissionGate({
  status,
  error,
  onRetry,
  children,
}: PropsWithChildren<CameraPermissionGateProps>) {
  if (status === "active") {
    return <>{children}</>;
  }

  const messages: Record<Exclude<CameraStatus, "active">, string> = {
    idle: "Camera not started.",
    requesting: "Requesting camera access…",
    denied: "Camera access denied. Grant permission to see the live feed.",
    unavailable: "No camera found on this device.",
    error: error ?? "Unable to access the camera.",
  };

  return (
    <div className={styles.gateMessage}>
      <p>{messages[status]}</p>
      {status === "denied" || status === "error" || status === "unavailable" ? (
        <button type="button" className={styles.retryButton} onClick={onRetry}>
          Retry
        </button>
      ) : null}
    </div>
  );
}

export default CameraPermissionGate;
