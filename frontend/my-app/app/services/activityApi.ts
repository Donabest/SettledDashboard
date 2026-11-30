import { apiFetch } from "./apiFetch";

export type ActivityType =
  | "USER_SIGNED_UP"
  | "PASSWORD_CHANGED"
  | "PASSWORD_RESET_COMPLETED"
  | "CLIENT_CREATED"
  | "CLIENT_UPDATED"
  | "CLIENT_DELETED"
  | "INVOICE_CREATED"
  | "INVOICE_UPDATED"
  | "INVOICE_DELETED"
  | "INVOICE_SENT"
  | "INVOICE_VIEWED"
  | "PAYMENT_INITIALIZED"
  | "PAYMENT_RECEIVED"
  | "PAYMENT_FAILED"
  | "PAYMENT_PAID"
  | "INVOICE_REMINDER_SENT"
  | "SETTINGS_UPDATED"
  | "USER_PROFILE_UPDATED";

export type ActivityRecord = {
  id: string;
  type: ActivityType;
  description: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
};

export type ActivityQuery = {
  page: number;
  limit: number;
  search?: string;
  type?: "PAYMENT" | "INVOICE" | "REMINDER" | "CLIENT" | "ACCOUNT";
  date?: "TODAY" | "YESTERDAY" | "EARLIER";
  sort?: "NEWEST" | "OLDEST";
};

export type ActivityResponse = {
  status: string;
  length: number;
  activities: ActivityRecord[];
  meta: { page: number; limit: number; total: number; totalPages: number };
  stats: { todayCount: number; paymentCount: number };
};

export async function getActivities(query: ActivityQuery) {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });
  if (query.search) params.set("search", query.search);
  if (query.type) params.set("type", query.type);
  if (query.date) params.set("date", query.date);
  if (query.sort) params.set("sort", query.sort);
  return apiFetch<ActivityResponse>(`activity?${params.toString()}`);
}
