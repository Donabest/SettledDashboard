"use client";

import { Save } from "lucide-react";
import { useState } from "react";
import type { prop } from "../utils/type";
import type { UserSettingsInput } from "../services/settingsApi";
import { currencies } from "../data/currencies";
import {
  useSaveUserSettings,
  useUserSettings,
} from "../Settings/useUserSettings";
import InvoicingSettingPreview from "./invoicingSettingPreview";
import SettingsHeader from "./settingsHeader";
import InvoiceSettingsField from "./invoiceSettingsField";

function InvoicingSettings({ activeTab }: prop) {
  const { settings, isLoading } = useUserSettings();
  const { saveSettings, isSaving } = useSaveUserSettings();
  const [draft, setDraft] = useState<UserSettingsInput>({});

  if (activeTab !== "Invoicing") return null;

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await saveSettings(draft);
      setDraft({});
    } catch {
      // The shared settings mutation reports the server error.
    }
  }

  const prefix = String(draft.invoicePrefix ?? settings?.invoicePrefix ?? "");
  const currency = String(draft.currency ?? settings?.currency ?? "NGN");
  const dueDays = Number(
    draft.defaultPaymentTermDays ?? settings?.defaultPaymentTermDays ?? 30,
  );
  const defaultNotes = String(
    draft.defaultNotes ?? settings?.defaultNotes ?? "",
  );
  const taxRate = Number(draft.defaultTaxRate ?? settings?.defaultTaxRate ?? 0);

  return (
    <div>
      <SettingsHeader
        title="Invoicing"
        desc="Set the defaults used when you create invoices."
      />
      {isLoading && !settings ? (
        <div className="mt-6 h-48 animate-pulse bg-white/3" />
      ) : (
        <>
          <form onSubmit={submit} className="mt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <InvoiceSettingsField label="Invoice prefix">
                <input
                  value={prefix}
                  maxLength={12}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      invoicePrefix: event.target.value,
                    }))
                  }
                  className="input rounded-none"
                />
              </InvoiceSettingsField>
              <InvoiceSettingsField label="Next invoice number">
                <input
                  value={`${prefix}${settings?.invoiceNumber ?? "—"}`}
                  readOnly
                  className="input rounded-none text-muted"
                />
              </InvoiceSettingsField>
              <InvoiceSettingsField label="Default payment terms">
                <select
                  value={dueDays}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      defaultPaymentTermDays: Number(event.target.value),
                    }))
                  }
                  className="input rounded-none"
                >
                  <option value={0}>Due on receipt</option>
                  <option value={7}>Due within 7 days</option>
                  <option value={14}>Due within 14 days</option>
                  <option value={30}>Due within 30 days</option>
                  <option value={60}>Due within 60 days</option>
                </select>
              </InvoiceSettingsField>
              <InvoiceSettingsField label="Currency">
                <select
                  value={currency}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      currency: event.target.value,
                    }))
                  }
                  className="input rounded-none"
                >
                  {currencies.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.code} — {item.label}
                    </option>
                  ))}
                  {!currencies.some((item) => item.code === currency) && (
                    <option value={currency}>{currency}</option>
                  )}
                </select>
              </InvoiceSettingsField>
              <InvoiceSettingsField label="Default tax rate (%)">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  value={taxRate}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      defaultTaxRate: Number(event.target.value),
                    }))
                  }
                  className="input rounded-none"
                />
              </InvoiceSettingsField>
              <div className="sm:col-span-2">
                <InvoiceSettingsField label="Default invoice note">
                  <textarea
                    rows={3}
                    value={defaultNotes}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        defaultNotes: event.target.value,
                      }))
                    }
                    placeholder="A short note shown to clients"
                    className="input resize-y rounded-none"
                  />
                </InvoiceSettingsField>
              </div>
            </div>
            <button
              type="submit"
              disabled={isSaving || Object.keys(draft).length === 0}
              className="mt-6 inline-flex items-center gap-2 border border-border px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={15} />
              {isSaving ? "Saving…" : "Save invoicing settings"}
            </button>
          </form>
          <InvoicingSettingPreview
            prefix={prefix}
            invoiceNumber={settings?.invoiceNumber ?? 0}
            currency={currency}
            dueDays={dueDays}
            businessName={settings?.businessName ?? "Your business"}
            businessEmail={settings?.businessEmail ?? ""}
          />
        </>
      )}
    </div>
  );
}

export default InvoicingSettings;
