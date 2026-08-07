import { useAppStore } from "../../store/appStore";
import NotificationToast from "./NotificationToast";
import styles from "./notifications.module.css";

/**
 * Small, non-blocking, temporary toasts (ui-guidelines.md §20). Fixed to
 * the top-left of the app shell — over Window 1's column, never over
 * Window 4 — satisfying §21 "Warnings never cover the surgical
 * workspace."
 */
function NotificationStack() {
  const notifications = useAppStore((state) => state.notifications);
  const dismissNotification = useAppStore((state) => state.dismissNotification);

  if (notifications.length === 0) return null;

  return (
    <div className={styles.stack}>
      {notifications.map((notification) => (
        <NotificationToast
          key={notification.id}
          notification={notification}
          onDismiss={dismissNotification}
        />
      ))}
    </div>
  );
}

export default NotificationStack;
