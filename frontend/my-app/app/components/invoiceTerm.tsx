import { useCreateInvoice } from "@/app/context/useCreateInvoice";
import { Switch } from "./ui/switch";
import { Dispatch, SetStateAction, useState } from "react";
import { cn } from "../lib/utils";
import { Plus, Trash2 } from "lucide-react";

type invoiceTermProp = {
  notes: string;
  setNotes: Dispatch<SetStateAction<string>>;
};
function InvoiceTerm({ notes, setNotes }: invoiceTermProp) {
  const { invoiceTerms, setInvoiceTerms } = useCreateInvoice();
  const [checked, setChecked] = useState(true);

  function editTerm(newValue: string, index: number) {
    setInvoiceTerms((currentTerm) =>
      currentTerm.map((term, i) => (i === index ? newValue : term)),
    );
  }
  return (
    <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold">Terms & note</h2>
        <p className="mt-1 text-xs text-muted">
          Keep both short and clear for your client.
        </p>
      </div>
      <div>
        <div className=" rounded-md border border-border bg-secondary px-4 py-3 transition-colors">
          <label className="mb-5 flex cursor-pointer items-center justify-between">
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
          {checked &&
            invoiceTerms.map((existTerm, i) => (
              <div
                key={i}
                className="flex justify-center items-center gap-3 mb-2"
              >
                <textarea
                  aria-label={`Term ${i + 1}`}
                  defaultValue={existTerm}
                  rows={2}
                  className="w-full border border-border outline-0 text-white/70 px-4 py-2 min-h-10 resize-y rounded-sm focus:text-white"
                  onChange={(e) => editTerm(e.target.value, i)}
                />
                <button
                  type="button"
                  aria-label={`Remove term ${i + 1}`}
                  className="cursor-pointer hover:text-red-500"
                  onClick={() =>
                    setInvoiceTerms((currentTerm) =>
                      currentTerm.filter((_, index) => index !== i),
                    )
                  }
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

          <button
            className="flex justify-start items-center text-xs gap-2 mt-4 cursor-pointer"
            onClick={() => setInvoiceTerms((current) => [...current, "Terms"])}
          >
            <Plus size={15} /> add term
          </button>
        </div>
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
