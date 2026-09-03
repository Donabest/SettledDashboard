import { useCreateInvoice } from "@/app/context/useCreateInvoice";
import { Switch } from "./ui/switch";
import { useState } from "react";
import { cn } from "../lib/utils";

function InvoiceTerm() {
  const { setNotes, notes } = useCreateInvoice();
  const [checked, setChecked] = useState(true);
  return (
    <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold">Terms & note</h2>
        <p className="mt-1 text-xs text-muted">
          Keep both short and clear for your client.
        </p>
      </div>
      <div>
        <label className="mb-5 flex cursor-pointer items-center justify-between rounded-md border border-border bg-secondary px-4 py-3 transition-colors">
          <span>
            <span className="block text-sm font-medium text-white">
              Default terms
            </span>
            <span className="mt-1 block text-xs text-muted">
              Include your saved terms and conditions on this invoice.
            </span>
          </span>
          <span className="flex items-center gap-2.5">
            <span
              className={cn(
                "text-xs font-medium",
                checked ? "text-primary" : "text-white",
              )}
            >
              {checked ? "On" : "Off"}
            </span>
            <Switch
              onClick={() => setChecked((ch) => !ch)}
              checked={checked}
              aria-label="Use default terms"
            />
          </span>
        </label>
      </div>
      <div className="space-y-4">
        <label>
          <span className="label">
            Note to client
            <span className="normal-case font-normal text-muted/70">
              (optional)
            </span>
          </span>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={2}
            className="input resize-none"
          />
        </label>
      </div>
    </div>
  );
}

export default InvoiceTerm;
