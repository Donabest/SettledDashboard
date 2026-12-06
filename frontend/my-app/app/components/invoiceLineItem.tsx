import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { InvoiceInput } from "../lib/invoiceSchema";

function InvoiceLineItem({
  currency,
  maxDiscount,
}: {
  currency: string;
  maxDiscount: number;
}) {
  const { register, control } = useFormContext<InvoiceInput>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const tax = useWatch({ control, name: "taxRate" });
  const discount = useWatch({ control, name: "discount" });

  return (
    <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Line items</h2>
          <p className="mt-1 text-xs text-muted">What are you billing for?</p>
        </div>
        <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-muted">
          {fields.length} items
        </span>
      </div>
      <div className="hidden grid-cols-[minmax(0,1fr)_72px_110px_32px] gap-3 px-1 pb-2 text-[10px] font-semibold uppercase tracking-wide text-muted sm:grid">
        <span>Description</span>
        <span>Qty</span>
        <span>Unit</span>
        <span />
      </div>
      <div className="space-y-3">
        {fields.map((item, i) => (
          <div
            key={i}
            className="grid gap-3 rounded-md border border-border/80 bg-secondary/50 p-3 sm:grid-cols-[minmax(0,1fr)_72px_110px_32px] sm:items-center sm:rounded-none sm:border-x-0 sm:border-t-0 sm:bg-transparent sm:px-1"
          >
            <input
              aria-label="Item description"
              defaultValue={item.description || ""}
              className="input"
              placeholder="Description"
              {...register(`items.${i}.description`)}
            />
            <input
              aria-label="Quantity"
              type="number"
              min="0"
              defaultValue={item.quantity || 0}
              className="input"
              {...register(`items.${i}.quantity`, { valueAsNumber: true })}
            />
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-sm text-muted">
                $
              </span>
              <input
                aria-label="Rate"
                type="number"
                min="0"
                defaultValue={item.unitPrice || 0}
                className="input pl-6"
                {...register(`items.${i}.unitPrice`, { valueAsNumber: true })}
              />
            </div>
            <button
              type="button"
              disabled={fields.length === 1}
              className="justify-self-end rounded p-2 text-muted transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Remove line item"
              onClick={() => remove(i)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary transition hover:text-primary/75"
        onClick={() => append({ description: "", quantity: 1, unitPrice: 0 })}
      >
        <Plus size={16} /> Add line item
      </button>
      <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
        <label>
          <span className="label">Discount amount</span>
          <div className="relative">
            <input
              type="number"
              min="0"
              max={maxDiscount}
              defaultValue={discount || 0}
              className="input pl-14 pr-8"
              {...register("discount", { valueAsNumber: true })}
            />
            <span className="absolute left-3 top-2.5 text-xs text-muted">
              {currency}
            </span>
          </div>
        </label>
        <label>
          <span className="label">Tax</span>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="100"
              defaultValue={tax || 0}
              className="input pr-8"
              {...register("taxRate", { valueAsNumber: true })}
            />
            <span className="absolute right-3 top-2.5 text-sm text-muted">
              %
            </span>
          </div>
        </label>
      </div>
    </div>
  );
}

export default InvoiceLineItem;
