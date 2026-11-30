import { clientResponse } from "../types/apiResponseType";
import type { clientType } from "../types/clientType";
import { apiFetch } from "./apiFetch";
import type { ClientFormValues } from "../components/clientModal";

export type clientParam = {
  page: number;
  limit: number;
  search?: string;
  sort?: string;
};

export async function getAllClient({ page, limit, search, sort }: clientParam) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search) params.set("search", search);
  if (sort) params.set("sort", sort);

  const path = `clients?${params}`;
  return apiFetch<clientResponse>(path, {
    method: "GET",
  });
}

export type clientInvoiceSummary = {
  id: string;
  title: string;
  number: string;
  invRef: string | null;
  status: "PAID" | "UNPAID" | "PARTIALLY_PAID";
  total: string;
  dueDate: string;
  issueDate: string;
  businessSnapshot: { currency?: string };
};

export type clientDetails = clientType & {
  invoiceCount: number;
  totalBilled: number;
  invoices: clientInvoiceSummary[];
};

export async function getClientById(id: string) {
  return apiFetch<{ status: string; data: clientDetails }>(
    `clients/${encodeURIComponent(id)}`,
  );
}

export type createdClient = Pick<
  clientType,
  "id" | "name" | "email" | "phone" | "address" | "city" | "country"
>;

export async function createClient(input: ClientFormValues) {
  return apiFetch<{ status: string; data: createdClient }>("clients", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateClient(id: string, input: ClientFormValues) {
  return apiFetch<{ status: string; data: createdClient }>(
    `clients/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
}

export async function deleteClient(id: string) {
  return apiFetch<null>(`clients/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
