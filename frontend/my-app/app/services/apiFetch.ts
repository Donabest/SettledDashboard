import { ApiError } from "../lib/ApiError";
import { getAuthSession } from "./authSessions";

export const API_URL = process.env.NEXT_PUBLIC_API_URL?.trim().replace(
  /\/+$/,
  "",
);
export type ApiInit = RequestInit & { auth?: boolean };

export async function apiFetch<T>(
  path: string,
  { auth = true, headers, ...init }: ApiInit = {},
): Promise<T> {
  if (!API_URL)
    throw new Error(
      "API configuration error: set NEXT_PUBLIC_API_URL to your backend base URL.",
    );

  const token = auth ? getAuthSession() : null;

  let res: Response;
  try {
    res = await fetch(`${API_URL}/${path}`, {
      ...init,
      signal: AbortSignal.timeout(30_000),
      headers: {
        ...(init.body &&
        !(typeof FormData !== "undefined" && init.body instanceof FormData)
          ? { "Content-Type": "application/json" }
          : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch (err) {
    const timedOut = err instanceof DOMException && err.name === "TimeoutError";
    throw new ApiError(
      timedOut
        ? "The server is taking too long to respond. It may be waking up, so try again in a moment."
        : "Can't reach the server. Check your connection.",
      0,
    );
  }

  const data = await res.json().catch(() => null);
  if (!res.ok)
    throw new ApiError(
      data?.message ?? `Request failed (${res.status})`,
      res.status,
    );
  return data as T;
}
