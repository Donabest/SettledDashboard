import { apiFetch } from "./apiFetch";
import type { invoiceType } from "../types/invoiceType";

export type PaymentQuery = {
  page: number;
  limit: number;
  search?: string;
  status?: "PENDING" | "SUCCESS" | "FAILED";
  date?: "THIS_MONTH" | "LAST_MONTH";
};

export type PaymentRecord = {
  id: string;
  invoiceId: string;
  reference: string;
  amount: string;
  status: "PENDING" | "SUCCESS" | "FAILED";
  channel: string | null;
  paymentMethod: string | null;
  createdAt: string;
  invoice: Pick<invoiceType, "id" | "title" | "number" | "invRef" | "status" | "total"> & {
    clientSnapshot: invoiceType["clientSnapshot"];
    businessSnapshot: invoiceType["businessSnapshot"];
    dueDate: string;
  };
  paymentSchedule: {
    id: string;
    description: string;
    percentage: string;
    dueDate: string;
  } | null;
};

export type PaymentStats = {
  totalReceived: number;
  successfulPayments: number;
  receivedThisMonth: number;
  paymentsThisMonth: number;
  averagePayment: number;
  largestPayment: number;
  largestPaymentClient: string;
};

export type PaymentsResponse = {
  status: string;
  length: number;
  data: PaymentRecord[];
  meta: { page: number; limit: number; total: number; totalPages: number };
  stats: PaymentStats;
};

export type PaymentInvoiceOption = Pick<
  invoiceType,
  | "id"
  | "title"
  | "number"
  | "invRef"
  | "status"
  | "total"
  | "splitPayment"
  | "clientSnapshot"
  | "businessSnapshot"
  | "paymentSchedule"
>;

export async function getPayments(query: PaymentQuery) {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });
  if (query.search) params.set("search", query.search);
  if (query.status) params.set("status", query.status);
  if (query.date) params.set("date", query.date);
  return apiFetch<PaymentsResponse>(`payments?${params.toString()}`);
}

export async function getPaymentInvoiceOptions(search = "") {
  const params = new URLSearchParams({ page: "1", limit: "100" });
  if (search.trim()) params.set("search", search.trim());
  return apiFetch<{ status: string; data: PaymentInvoiceOption[] }>(
    `invoices/payment-options?${params.toString()}`,
  );
}

export async function recordPayment(
  invoiceId: string,
  input: { paymentMethod: "BANK_TRANSFER" | "BITCOIN" | "CASH" | "OTHER"; reference?: string },
  scheduleId?: string,
) {
  const params = new URLSearchParams();
  if (scheduleId) params.set("scheduleId", scheduleId);
  const query = params.size ? `?${params.toString()}` : "";
  return apiFetch<{ status: string; message: string }>(
    `payments/${encodeURIComponent(invoiceId)}/pay${query}`,
    { method: "POST", body: JSON.stringify(input) },
  );
}
