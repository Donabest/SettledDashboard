import { User } from "../types/apiResponseType";
import { apiFetch } from "./apiFetch";

export async function getCurrentUser(): Promise<User> {
  const response = await apiFetch<{ status: string; user: User }>("users/me");
  return response.user;
}

export type UpdateProfileInput = {
  name: string;
  email: string;
  phone: string | null;
};

export async function updateProfile(input: UpdateProfileInput) {
  const response = await apiFetch<{ status: string; data: { user: User } }>(
    "users/updateMe",
    { method: "PATCH", body: JSON.stringify(input) },
  );
  return response.data.user;
}

export async function updatePassword(input: {
  currentPassword: string;
  password: string;
  confirmPassword: string;
}) {
  return apiFetch<{ token: string; status: string; user: User }>(
    "users/updateMyPassword",
    { method: "PATCH", body: JSON.stringify(input) },
  );
}

export async function deactivateMyAccount() {
  return apiFetch<null>("users/deleteMe", { method: "PATCH" });
}

export async function deleteMyAccount() {
  return apiFetch<null>("users/me", { method: "DELETE" });
}
