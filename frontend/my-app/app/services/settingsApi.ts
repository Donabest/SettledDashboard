import { apiFetch } from "./apiFetch";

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
  BTCAddress: string | null;
  paymentInstructions: string | null;
  notificationsEnabled: boolean;
  invoiceNotifications: boolean;
  paymentNotifications: boolean;
  clientNotifications: boolean;
  reminderNotifications: boolean;
};

export type UserSettingsInput = Partial<
  Omit<UserSettings, "id" | "userId" | "invoiceNumber">
>;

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
