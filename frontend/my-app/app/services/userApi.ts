import { User } from "../types/apiResponseType";
import { API_URL } from "./authApi";
import { getAuthSession } from "./authSessions";

export async function getCurrentUser(): Promise<User> {
  const token = getAuthSession();
  if (!token) throw new Error("Not Logged In");

  const res = await fetch(`${API_URL}/users/me`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message ?? `Request Failed ((${res.status}))`);
  }

  return data;
}
