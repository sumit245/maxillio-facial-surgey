import { useEffect } from "react";
import { X } from "lucide-react";
import type { AppNotification } from "../../types/status";
import styles from "./notifications.module.css";

const AUTO_DISMISS_MS = 4000;

const SEVERITY_CLASS: Record<AppNotification["severity"], string> = {
  info: "",
  success: styles.toastSuccess,
  warning: styles.toastWarning,
  error: styles.toastError,
};

interface NotificationToastProps {
  notification: AppNotification;
  onDismiss: (id: string) => void;
}

function NotificationToast({ notification, onDismiss }: NotificationToastProps) {
  // Scheduled per-toast (not in the stack) so each notification's timer is
  // scoped to its own mount lifetime, not reset by unrelated stack changes.
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(notification.id), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [notification.id, onDismiss]);

  return (
    <div className={`${styles.toast} ${SEVERITY_CLASS[notification.severity]}`}>
      <span>{notification.message}</span>
      <button
        type="button"
        className={styles.dismiss}
        onClick={() => onDismiss(notification.id)}
        title="Dismiss"
      >
        <X size={14} strokeWidth={1.75} />
      </button>
    </div>
  );
}

export default NotificationToast;
