import { clientResponse } from "../types/apiResponseType";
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

export async function createClient(input: ClientFormValues) {
  return apiFetch("clients", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
