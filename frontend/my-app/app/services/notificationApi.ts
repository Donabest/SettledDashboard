import { apiFetch } from "./apiFetch";

export type NotificationType =
  | "INVOICE_OVERDUE"
  | "INVOICE_CREATED"
  | "INVOICE_VIEWED"
  | "CLIENT_CREATED"
  | "PAYMENT_RECEIVED"
  | "PAYMENT_PAID"
  | "PAYMENT_FAILED"
  | "REMINDER_SENT"
  | "INVOICE_DUE_SOON";

export type NotificationRecord = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl: string | null;
  referenceId: string | null;
  isRead: boolean;
  createdAt: string;
};

export type NotificationResponse = {
  status: string;
  length: number;
  data: NotificationRecord[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

export async function getNotifications(
  page: number,
  unreadOnly = false,
  limit = 12,
  search = "",
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search.trim()) params.set("search", search.trim());
  return apiFetch<NotificationResponse>(
    `notifications${unreadOnly ? "/unread" : ""}?${params.toString()}`,
  );
}

export async function markNotificationAsRead(id: string) {
  return apiFetch<{ status: string }>(
    `notifications/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
    },
  );
}

export async function markAllNotificationsAsRead() {
  return apiFetch<{ status: string; data: { count: number } }>(
    "notifications/readAll",
    { method: "PATCH" },
  );
}
