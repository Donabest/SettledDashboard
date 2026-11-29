"use client";

import { useState } from "react";
import { FileText, MessageSquareText, Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Switch } from "./ui/switch";
import { useCreateInvoice } from "../context/useCreateInvoice";
import type { InvoiceInput } from "../lib/invoiceSchema";

function InvoiceTerm() {
  const { register, control } = useFormContext<InvoiceInput>();
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "terms",
  });
  const { terms: savedTerms } = useCreateInvoice();
  const [useDefaults, setUseDefaults] = useState(false);

  function toggleDefaults(on: boolean) {
    setUseDefaults(on);
    replace(
      on
        ? savedTerms.map((text) => text.trim()).filter(Boolean).map((text) => ({ text }))
        : [],
    );
  }

  return (
    <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex items-start gap-3 border-b border-border pb-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-border bg-secondary text-muted">
          <FileText size={16} />
        </span>
        <div>
          <h2 className="text-base font-semibold text-white">Terms & note</h2>
          <p className="mt-1 text-xs text-muted">
            Add the conditions and a personal message for this invoice.
          </p>
        </div>
      </div>

      <div className="border border-border bg-secondary/50 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-white">Business default terms</p>
            <p className="mt-1 text-xs text-muted">
              {savedTerms.length
                ? `${savedTerms.length} saved ${savedTerms.length === 1 ? "term" : "terms"} available from invoice settings.`
                : "No default terms saved. You can add terms for this invoice below."}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Switch
              checked={useDefaults}
              onCheckedChange={toggleDefaults}
              aria-label="Use default terms"
            />
            <span className="min-w-7 text-xs font-medium text-muted">
              {useDefaults ? "On" : "Off"}
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {fields.length ? (
            fields.map((field, i) => (
              <div
                key={field.id}
                className="flex items-start gap-3 border border-border bg-card p-3"
              >
                <span className="mt-2 min-w-7 text-[10px] font-semibold uppercase tracking-wide text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <textarea
                  aria-label={`Invoice term ${i + 1}`}
                  rows={2}
                  placeholder="Add a term or condition..."
                  className="min-h-10 flex-1 resize-y bg-transparent py-1 text-sm leading-5 text-white outline-none placeholder:text-muted/70"
                  {...register(`terms.${i}.text`)}
                />
                <button
                  type="button"
                  aria-label={`Remove term ${i + 1}`}
                  className="p-2 text-muted transition-colors hover:bg-red-500/10 hover:text-red-400"
                  onClick={() => remove(i)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          ) : (
            <p className="border border-dashed border-border px-3 py-4 text-center text-xs text-muted">
              No terms will appear on this invoice.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => append({ text: "" })}
          className="mt-3 inline-flex items-center gap-2 border border-border px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/5"
        >
          <Plus size={14} /> Add custom term
        </button>
      </div>

      <label className="mt-5 block">
        <span className="mb-2 flex items-center gap-2 text-xs font-semibold text-white">
          <MessageSquareText size={14} className="text-muted" /> Note to client
          <span className="font-normal text-muted">Optional</span>
        </span>
        <span className="mb-2 block text-[11px] text-muted">
          Add a short message that appears beneath the terms on the invoice.
        </span>
        <textarea
          rows={3}
          placeholder="e.g. Thank you for your business. Please reach out if you have any questions."
          className="input resize-y rounded-none border-border outline-none focus:border-border focus:ring-0"
          {...register("notes")}
        />
      </label>
    </section>
  );
}

export default InvoiceTerm;
