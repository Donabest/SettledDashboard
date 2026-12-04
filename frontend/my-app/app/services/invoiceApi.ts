import { invoicesResponse } from "../types/apiResponseType";
import { invoiceType } from "../types/invoiceType";
import { createInvoiceValues } from "../types/types";
import { apiFetch } from "./apiFetch";

export type InvoiceQuery = {
  page: number;
  limit: number;
  status?: string;
  search?: string;
  sort?: string;
};

export type CreatedInvoiceResponse = {
  status: string;
  invoices: { id: string; slug: string };
};

export type UpdateInvoiceInput = {
  title?: string;
  dueDate?: string;
  notes?: string;
  terms?: string[];
  items?: {
    description: string;
    quantity: number;
    unitPrice: number;
  }[];
  splitPayment?: boolean;
  paymentSchedule?: {
    percentage: number;
    description: string;
    dueDate: string;
  }[];
};

export async function getAllInvoice({
  page,
  limit,
  status,
  search,
  sort,
}: InvoiceQuery): Promise<invoicesResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (status) params.set("status", status); // only send it when it has a value
  if (search) params.set("search", search);
  if (sort) params.set("sort", sort);

  const path = `invoices?${params}`;

  return apiFetch<invoicesResponse>(path);
}

export async function createInvoice(
  input: createInvoiceValues,
): Promise<CreatedInvoiceResponse> {
  const path = "invoices";
  const init: RequestInit = {
    method: "POST",
    body: JSON.stringify(input),
  };
  return apiFetch<CreatedInvoiceResponse>(path, init);
}

export async function sendInvoice(id: string) {
  return apiFetch<{ status: string; message: string }>(
    `invoices/${encodeURIComponent(id)}/send`,
    { method: "POST" },
  );
}

export async function updateInvoice(
  id: string,
  input: UpdateInvoiceInput,
) {
  return apiFetch(`invoices/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function deleteInvoice(id: string) {
  return apiFetch<null>(`invoices/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function getInvoiceById(id: string) {
  return apiFetch<{ status: string; data: invoiceType }>(`invoices/${encodeURIComponent(id)}`);
}

export type PublicInvoice = Omit<invoiceType, "payments"> & {
  payments: Pick<invoiceType["payments"][number], "id" | "amount" | "status" | "channel">[];
  onlinePaymentAvailable: boolean;
};

export async function getPublicInvoiceBySlug(slug: string) {
  return apiFetch<{ status: string; invoice: PublicInvoice }>(
    `invoices/public/${encodeURIComponent(slug)}`,
    { auth: false },
  );
}
