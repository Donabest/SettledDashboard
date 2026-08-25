import { Save } from "lucide-react";
import { useState } from "react";
import { prop } from "../utils/type";
import InvoicingSettingPreview from "./invoicingSettingPreview";

function InvocingSettings({ activeTab }: prop) {
  const [prefix, setPrefix] = useState("INV-");
  const [terms, setTerms] = useState("Due within 14 days");
  return (
    <>
      {activeTab === "Invoicing" && (
        <div>
          <div className="border-b border-border pb-5">
            <h2 className="text-lg font-medium text-white">Invoicing</h2>
            <p className="mt-1 text-sm text-muted">
              Set the defaults your clients see on every invoice.
            </p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted">
                Invoice prefix
              </span>
              <input
                value={prefix}
                onChange={(event) => setPrefix(event.target.value)}
                className="w-full rounded-sm border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none "
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted">
                Payment terms
              </span>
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
            </label>
          </div>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-xs font-medium text-muted">
              Invoice note
            </span>
            <textarea
              defaultValue="Thank you for your business."
              rows={3}
              className="w-full resize-none rounded-sm border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none "
            />
          </label>
          <button className="mt-6 flex items-center gap-2 rounded-sm  px-4 py-2.5 text-xs font-semibold text-secondary transition-colors ">
            <Save size={15} />
            Save invoicing settings
          </button>
          <InvoicingSettingPreview pre={prefix} term={terms} />
        </div>
      )}
    </>
  );
}

export default InvocingSettings;
