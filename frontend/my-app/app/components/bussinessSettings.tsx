import { Building2, ImageUp, Save } from "lucide-react";
import { prop } from "../utils/type";
import { Field } from "./field";

function bussinessSettings({ activeTab }: prop) {
  return (
    <>
      {activeTab === "Business" && (
        <div>
          <div className="border-b border-border pb-5">
            <h2 className="text-lg font-medium text-white">Business details</h2>
            <p className="mt-1 text-sm text-muted">
              These details appear on your invoices and client communications.
            </p>
          </div>
          <div className="mt-6 rounded-sm border border-dashed border-border bg-secondary/40 p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-sm bg-sky-400/10 text-sky-400">
                <Building2 size={26} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">Business logo</p>
                <p className="mt-1 text-xs text-muted">
                  Upload a square logo for invoices and receipts.
                </p>
              </div>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-border px-3 py-2 text-xs text-white transition-colors hover:bg-white/5">
                <ImageUp size={15} />
                Upload logo
                <input type="file" accept="image/*" className="sr-only" />
              </label>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Business name" value="Settled Studio" />
            <Field label="Business email" value="hello@settledstudio.com" />
            <Field label="Business address" value="14 Admiralty Way, Lagos" />
            <Field label="Tax ID" placeholder="Add Tax ID" />
          </div>
          <button className="mt-7 flex items-center gap-2 rounded-sm  px-4 py-2.5 text-xs font-semibold text-white transition-colors border border-muted/10 cursor-pointer hover:border-white/20">
            <Save size={15} />
            Save business details
          </button>
        </div>
      )}
    </>
  );
}

export default bussinessSettings;
