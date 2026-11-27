import { invoicesResponse } from "../types/apiResponseType";
import { createInvoiceValues } from "../types/types";
import { API_URL } from "./authApi";
import { getAuthSession } from "./authSessions";

export type InvoiceQuery = {
  page: number;
  limit: number;
  status?: string;
  search?: string;
  sort?: string;
};

const token = getAuthSession();

type requestType = {
  method: string;
  params?: URLSearchParams;
  input?: createInvoiceValues;
};
async function request({ method, params, input }: requestType) {
  const url = params ? `${API_URL}/invoices?${params}` : `${API_URL}/invoices`;
  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    ...(input && { body: JSON.stringify(input) }),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message ?? `Request failed ((${res.status}))`);
  }

  return data;
}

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

  return request({ method: "GET", params: params });
}

export async function createInvoice(input: createInvoiceValues) {
  return request({ method: "POST", input });
}
