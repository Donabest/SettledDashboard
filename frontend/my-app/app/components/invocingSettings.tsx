import { Save } from "lucide-react";
import { useState } from "react";
import { prop } from "../utils/type";
import InvoicingSettingPreview from "./invoicingSettingPreview";
import SettingsHeader from "./settingsHeader";
import InvoiceSettingsField from "./invoiceSettingsField";

function InvocingSettings({ activeTab }: prop) {
  const [prefix, setPrefix] = useState("INV-");
  const [prefixNum, setPrefixNum] = useState("10001");
  const [terms, setTerms] = useState("Due within 14 days");
  const [currency, setCurrency] = useState("$");

  return (
    <>
      {activeTab === "Invoicing" && (
        <div>
          <SettingsHeader
            title="Invoicing"
            desc="Set the defaults your clients see on every invoice."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <InvoiceSettingsField label="Invoice prefix">
              <input
                value={prefix}
                onChange={(event) => setPrefix(event.target.value)}
                className="w-full rounded-sm border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none "
              />
            </InvoiceSettingsField>

            <InvoiceSettingsField label="Payment terms">
              <select
                value={terms}
                onChange={(event) => setTerms(event.target.value)}
                className="w-full rounded-sm border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none "
              >
                <option>Due on receipt</option>
                <option>Due within 7 days</option>
                <option>Due within 14 days</option>
                <option>Due within 30 days</option>
              </select>
            </InvoiceSettingsField>

            <InvoiceSettingsField label="Invoice Number">
              <input
                value={prefixNum}
                onChange={(event) => setPrefixNum(event.target.value)}
                className="w-full rounded-sm border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none "
              />
            </InvoiceSettingsField>
            <InvoiceSettingsField label="Currency">
              <select
                name="Currency"
                value={currency}
                className="w-full rounded-sm border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none "
                onChange={(event) => setCurrency(event.target.value)}
              >
                <option value="₦">NGN</option>
                <option value="$">USD</option>
                <option value="€">EUR</option>
              </select>
            </InvoiceSettingsField>
          </div>
          <div className="mt-4">
            <InvoiceSettingsField label="Invoice note">
              <textarea
                defaultValue="Thank you for your business."
                rows={3}
                className="w-full resize-none rounded-sm border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none "
              />
            </InvoiceSettingsField>
          </div>

          <button className="mt-6 flex items-center gap-2 rounded-sm  px-4 py-2.5 text-xs font-semibold text-secondary transition-colors ">
            <Save size={15} />
            Save invoicing settings
          </button>
          <InvoicingSettingPreview
            pre={prefix}
            term={terms}
            preNum={prefixNum}
            curr={currency}
          />
        </div>
      )}
    </>
  );
}

export default InvocingSettings;
