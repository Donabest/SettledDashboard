"use client";

import { Building2, ImageUp, Save } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useActionFeedback } from "../context/actionFeedback";
import type { prop } from "../utils/type";
import {
  uploadBusinessLogo,
  type UserSettingsInput,
} from "../services/settingsApi";
import {
  useSaveUserSettings,
  useUserSettings,
  userSettingsQueryKey,
} from "../Settings/useUserSettings";
import SettingsHeader from "./settingsHeader";
import { useSettingImage } from "../Settings/useSettingImage";
import PaystackSettlementAccount from "./paystackSettlementAccount";
import { PAYSTACK_ENABLED } from "../config/features";

const businessFields = [
  {
    key: "businessName",
    label: "Business name",
    placeholder: "Your business name",
  },
  {
    key: "businessEmail",
    label: "Business email",
    placeholder: "billing@example.com",
    type: "email",
  },
  {
    key: "businessPhone",
    label: "Business phone",
    placeholder: "Add a contact number",
    type: "tel",
  },
  {
    key: "businessAddress",
    label: "Business address",
    placeholder: "Street, city, country",
  },
  { key: "bankName", label: "Bank name", placeholder: "Bank name" },
  { key: "accountName", label: "Account name", placeholder: "Name on account" },
  {
    key: "accountNumber",
    label: "Account number",
    placeholder: "Account number",
  },
  { key: "BTCAddress", label: "Bitcoin address", placeholder: "BTC address" },
  {
    key: "paymentInstructions",
    label: "Payment instructions",
    placeholder: "Instructions shown to clients",
    wide: true,
  },
] as const;

function BusinessSettings({ activeTab }: prop) {
  const { settings, isLoading } = useUserSettings();
  const { saveSettings, isSaving } = useSaveUserSettings();
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const [draft, setDraft] = useState<UserSettingsInput>({});
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoVersion, setLogoVersion] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const { imageUrl: savedLogo, error: logoError } = useSettingImage(
    "logo",
    Boolean(settings?.logoUrl),
    logoVersion,
  );

  if (activeTab !== "Business") return null;

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await saveSettings(draft);
      setDraft({});
    } catch {
      // The shared settings mutation reports the server error to the user.
    }
  }

  async function changeLogo(file?: File) {
    if (!file) return;
    if (
      !/image\/(jpeg|png|webp)/.test(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      notify({
        tone: "error",
        title: "Logo not accepted",
        description: "Choose a JPG, PNG, or WEBP image under 2 MB.",
      });
      return;
    }
    const localPreview = URL.createObjectURL(file);
    setLogoPreview(localPreview);
    setIsUploading(true);
    try {
      await uploadBusinessLogo(file);
      await queryClient.invalidateQueries({ queryKey: userSettingsQueryKey });
      URL.revokeObjectURL(localPreview);
      setLogoPreview(null);
      setLogoVersion((version) => version + 1);
      notify({
        title: "Logo updated",
        description: "Your business logo has been saved.",
      });
    } catch (error) {
      URL.revokeObjectURL(localPreview);
      setLogoPreview(null);
      notify({
        tone: "error",
        title: "Couldn't upload logo",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsUploading(false);
    }
  }

  const logoUrl = logoPreview ?? savedLogo;

  return (
    <div>
      <SettingsHeader
        title="Business details"
        desc="These details appear on your invoices and client communications."
      />
      <div className="mt-6 flex flex-col gap-4 border border-dashed border-border bg-secondary/40 p-4 sm:flex-row sm:items-center">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-border bg-card text-muted">
          {logoUrl ? (
            <div
              role="img"
              aria-label="Business logo"
              className="h-full w-full bg-cover bg-center"
              style={{ backgroundImage: `url("${logoUrl}")` }}
            />
          ) : (
            <Building2 size={25} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-white">Business logo</p>
          <p className="mt-1 text-xs text-muted">
            Upload a square logo for invoices and receipts.
          </p>
          {logoError && settings?.logoUrl && (
            <div className="mt-1">
              <p role="alert" className="max-w-sm text-[11px] text-amber-300">
                {logoError}
              </p>
              <button
                type="button"
                onClick={() => setLogoVersion((version) => version + 1)}
                className="mt-1 text-[11px] text-white hover:underline"
              >
                Retry image
              </button>
            </div>
          )}
        </div>
        <label className="inline-flex cursor-pointer items-center justify-center gap-2 border border-border px-3 py-2 text-xs text-white transition-colors hover:bg-white/5">
          <ImageUp size={15} />
          {isUploading ? "Uploading…" : "Upload logo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={isUploading}
            onChange={(event) =>
              void changeLogo(event.currentTarget.files?.[0])
            }
          />
        </label>
      </div>

      {PAYSTACK_ENABLED && <PaystackSettlementAccount settings={settings} />}

      {isLoading && !settings ? (
        <div className="mt-6 h-48 animate-pulse bg-white/3" />
      ) : (
        <form onSubmit={submit} className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {businessFields.map((field) => {
              if (
                settings?.paystackConnected &&
                ["bankName", "accountName", "accountNumber"].includes(field.key)
              ) {
                return null;
              }
              const value = draft[field.key] ?? settings?.[field.key] ?? "";
              return (
                <label
                  key={field.key}
                  className={`block ${"wide" in field && field.wide ? "sm:col-span-2" : ""}`}
                >
                  <span className="label">{field.label}</span>
                  <input
                    type={"type" in field ? field.type : "text"}
                    value={String(value)}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        [field.key]: event.target.value,
                      }))
                    }
                    placeholder={field.placeholder}
                    className="input rounded-none"
                  />
                </label>
              );
            })}
          </div>
          <button
            type="submit"
            disabled={isLoading || isSaving || Object.keys(draft).length === 0}
            className="mt-7 inline-flex items-center gap-2 border border-border px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={15} />
            {isSaving ? "Saving…" : "Save business details"}
          </button>
        </form>
      )}
    </div>
  );
}

export default BusinessSettings;
