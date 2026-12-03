import { AuthResponse, logOutResponse } from "../types/apiResponseType";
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

export async function googleAuthRequest(code: string) {
  return apiFetch<AuthResponse>("users/google", {
    method: "POST",
    body: JSON.stringify({ code }),
    auth: false,
    credentials: "include",
    headers: { "X-Requested-With": "XMLHttpRequest" },
  });
}

export async function logOut() {
  return apiFetch<logOutResponse>("users/logout", {
    method: "POST",
    auth: false,
    credentials: "include",
  });
}

export async function requestPasswordReset(email: string) {
  return apiFetch<{ status: string; message: string }>("users/forgetPassword", {
    method: "POST",
    body: JSON.stringify({ email }),
    auth: false,
  });
}

export async function resetPassword(
  token: string,
  input: { password: string; confirmPassword: string },
) {
  return apiFetch<AuthResponse>(
    `users/resetPassword/${encodeURIComponent(token)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
      auth: false,
    },
  );
}
