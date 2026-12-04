import { apiFetch, API_URL } from "./apiFetch";
import { getAuthSession } from "./authSessions";

export type UserSettings = {
  id: string;
  userId: string;
  businessName: string | null;
  businessEmail: string | null;
  businessPhone: string | null;
  businessAddress: string | null;
  logoUrl: string | null;
  currency: string;
  invoicePrefix: string;
  invoiceNumber: number;
  defaultTaxRate: number;
  defaultNotes: string | null;
  defaultTerms: string[];
  defaultPaymentTermDays: number;
  bankName: string | null;
  accountName: string | null;
  accountNumber: string | null;
  paystackConnected: boolean;
  BTCAddress: string | null;
  paymentInstructions: string | null;
  notificationsEnabled: boolean;
  invoiceNotifications: boolean;
  paymentNotifications: boolean;
  clientNotifications: boolean;
  reminderNotifications: boolean;
};

export type UserSettingsInput = Partial<
  Omit<UserSettings, "id" | "userId" | "invoiceNumber" | "paystackConnected">
>;

export type PaystackBank = { name: string; code: string };
export type PaystackAccountInput = { bankCode: string; accountNumber: string };

export async function getPaystackBanks() {
  const response = await apiFetch<{ data: PaystackBank[] }>(
    "settings/paystack/banks",
  );
  return response.data;
}

export async function resolvePaystackBankAccount(input: PaystackAccountInput) {
  const response = await apiFetch<{
    data: { account_name: string; bank_id: number };
  }>("settings/paystack/resolve", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data;
}

export async function connectPaystackAccount(
  input: PaystackAccountInput & { expectedAccountName: string },
) {
  const response = await apiFetch<{
    data: {
      bankName: string | null;
      accountName: string | null;
      accountNumber: string | null;
      paystackConnected: boolean;
    };
  }>("settings/paystack/connect", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data;
}

export async function disconnectPaystackAccount() {
  return apiFetch<{ data: { paystackConnected: boolean } }>(
    "settings/paystack/connect",
    { method: "DELETE" },
  );
}

export async function getUserSettings() {
  const response = await apiFetch<{
    status: string;
    userSetting: UserSettings;
  }>("settings");
  return response.userSetting;
}

export async function updateUserSettings(input: UserSettingsInput) {
  const response = await apiFetch<{ status: string; data: UserSettings }>(
    "settings",
    { method: "PATCH", body: JSON.stringify(input) },
  );
  return response.data;
}

export async function uploadBusinessLogo(file: File) {
  const body = new FormData();
  body.append("image", file);
  const response = await apiFetch<{ fileUrl: string; message: string }>(
    "settings/uploadlogo",
    { method: "PATCH", body },
  );
  return response.fileUrl;
}

export async function uploadProfilePhoto(file: File) {
  const body = new FormData();
  body.append("image", file);
  const response = await apiFetch<{
    data: { user: import("../types/apiResponseType").User };
  }>("settings/uploadProfilePhoto", { method: "PATCH", body });
  return response.data.user;
}

export async function fetchSettingImage(kind: "profile" | "logo") {
  if (!API_URL) throw new Error("API configuration is missing.");
  const token = getAuthSession();
  if (!token)
    throw new Error("Your session has expired. Please sign in again.");

  const response = await fetch(`${API_URL}/settings/image/${kind}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? "Image could not be retrieved.");
  }
  return URL.createObjectURL(await response.blob());
}
