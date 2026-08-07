export type PrecisionLevel = "standard" | "fine" | "microsurgical";

export type NotificationSeverity = "info" | "success" | "warning" | "error";

export interface AppNotification {
  id: string;
  message: string;
  severity: NotificationSeverity;
  createdAt: number;
}
