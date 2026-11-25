import { invoicesResponse } from "../types/apiResponseType";
import { API_URL } from "./authApi";
import { getAuthSession } from "./authSessions";

export type InvoiceQuery = {
  page: number;
  limit: number;
  status?: string;
  search?: string;
  sort?: string;
};

export async function getAllInvoice({
  page,
  limit,
  status,
  search,
  sort,
}: InvoiceQuery): Promise<invoicesResponse> {
  const token = getAuthSession();

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (status) params.set("status", status); // only send it when it has a value
  if (search) params.set("search", search);
  if (sort) params.set("sort", sort);

  const res = await fetch(`${API_URL}/invoices?${params}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message ?? `Request failed ((${res.status}))`);
  }

  return data;
}
