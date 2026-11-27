"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Switch } from "./ui/switch";
import { cn } from "../lib/utils";
import { useCreateInvoice } from "../context/useCreateInvoice";
import type { InvoiceInput } from "../lib/invoiceSchema";

function InvoiceTerm() {
  const { register, control } = useFormContext<InvoiceInput>();
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "terms",
  });
  const { invoiceTerms: savedTerms } = useCreateInvoice();
  const [useDefaults, setUseDefaults] = useState(false);

  function toggleDefaults(on: boolean) {
    setUseDefaults(on);
    replace(on ? (savedTerms ?? []).map((text) => ({ text })) : []);
  }

  return (
    <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold">Terms & note</h2>
        <p className="mt-1 text-xs text-muted">
          Keep both short and clear for your client.
        </p>
      </div>

      <div className="rounded-md border border-border bg-secondary px-4 py-3">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-white">Default terms</p>
            <p className="mt-1 text-xs text-muted">
              Include your saved terms and conditions on this invoice.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                "text-xs font-medium",
                useDefaults ? "text-primary" : "text-white",
              )}
            >
              {useDefaults ? "On" : "Off"}
            </span>
            <Switch
              checked={useDefaults}
              onCheckedChange={toggleDefaults}
              aria-label="Use default terms"
            />
          </div>
        </div>

        {fields.map((field, i) => (
          <div key={field.id} className="mb-2 flex items-center gap-3">
            <textarea
              aria-label={`Term ${i + 1}`}
              rows={2}
              className="min-h-10 w-full resize-y rounded-sm border border-border px-4 py-2 text-white/70 outline-0 focus:text-white"
              {...register(`terms.${i}.text`)}
            />
            <button
              type="button"
              aria-label={`Remove term ${i + 1}`}
              className="cursor-pointer hover:text-red-500"
              onClick={() => remove(i)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => append({ text: "" })}
          className="mt-4 flex cursor-pointer items-center gap-2 text-xs"
        >
          <Plus size={15} /> Add term
        </button>
      </div>

      <label className="mt-4 block">
        <span className="label">
          Note to client{" "}
          <span className="normal-case font-normal text-muted/70">
            (optional)
          </span>
        </span>
        <textarea
          rows={2}
          className="input resize-none"
          {...register("notes")}
        />
      </label>
    </div>
  );
}

export default InvoiceTerm;
