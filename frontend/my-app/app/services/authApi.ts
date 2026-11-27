import { AuthResponse } from "../types/apiResponseType";
import { AuthValues } from "../types/types";
import { apiFetch } from "./apiFetch";

export const API_URL = process.env.NEXT_PUBLIC_API_URL?.trim().replace(
  /\/+$/,
  "",
);

export async function AuthRequest(
  mode: "signup" | "login",
  input: AuthValues,
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>(`users/${mode}`, {
    method: "POST",
    body: JSON.stringify(input),
    auth: false,
    credentials: "include",
  });
}
