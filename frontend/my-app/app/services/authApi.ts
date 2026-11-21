import { AuthResponse } from "../types/apiResponseType";
import { AuthValues } from "../types/types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL?.trim().replace(
  /\/+$/,
  "",
);

export async function AuthRequest(
  mode: "signup" | "login",
  input: AuthValues,
): Promise<AuthResponse> {
  if (!API_URL)
    throw new Error(
      "API configuration error: set NEXT_PUBLIC_API_URL to your backend base URL.",
    );
  console.log("Auth request:", API_URL);

  const res = await fetch(`${API_URL}/users/${mode}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(input),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      data?.message ??
        (res.status === 401
          ? "Incorrect email or password."
          : "Something went wrong. Try again."),
    );
  }

  return data;
}
