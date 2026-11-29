"use client";

import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { CalendarDays, CircleCheck, Plus, Trash2 } from "lucide-react";
import { Switch } from "./ui/switch";
import type { InvoiceInput } from "../lib/invoiceSchema";

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

export default function InvoicePaymentSchedule({ total }: { total: number }) {
  const { control, register, getValues, setValue, clearErrors } =
    useFormContext<InvoiceInput>();
  const splitPayment = useWatch({ control, name: "splitPayment" }) ?? false;
  const schedule = useWatch({ control, name: "paymentSchedule" }) ?? [];
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "paymentSchedule",
  });

  const percentageTotal = schedule.reduce(
    (sum, payment) => sum + (Number(payment.percentage) || 0),
    0,
  );
  const isScheduleValid =
    fields.length >= 2 &&
    percentageTotal === 100 &&
    schedule.every(
      (payment) =>
        Number.isInteger(payment.percentage) &&
        payment.percentage >= 1 &&
        payment.percentage <= 100 &&
        payment.description.trim().length > 0 &&
        payment.dueDate.length > 0,
    );

  function toggleSplit(enabled: boolean) {
    if (enabled) {
      const dueDate =
        getValues("dueDate") || new Date().toISOString().slice(0, 10);
      const today = new Date().toISOString().slice(0, 10);
      replace([
        { percentage: 50, description: "Upfront deposit", dueDate: today },
        { percentage: 50, description: "Final balance", dueDate },
      ]);
      setValue("splitPayment", true, { shouldDirty: true });
      return;
    }

    replace([]);
    clearErrors("paymentSchedule");
    setValue("splitPayment", false, { shouldDirty: true });
  }

  return (
    <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-base font-semibold text-white">Payment schedule</p>
          <p className="mt-1 text-xs text-muted">
            Split the invoice into milestones or request one full payment.
          </p>
        </div>
        <label className="flex items-center gap-3 self-start sm:self-auto">
          <span className="text-xs font-medium text-muted">
            {splitPayment ? "Split payment on" : "Full payment"}
          </span>
          <Switch
            checked={splitPayment}
            onCheckedChange={toggleSplit}
            aria-label="Enable split payments"
          />
        </label>
      </div>

      {splitPayment && (
        <div className="mt-5 border-t border-border pt-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Payment milestones
              </p>
              <p className="mt-1 text-[11px] text-muted">
                Percentages must total 100%.
              </p>
            </div>
            <span
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                percentageTotal === 100 ? "text-primary" : "text-accent"
              }`}
            >
              {percentageTotal === 100 && <CircleCheck size={14} />}
              {percentageTotal === 100
                ? "100% allocated"
                : percentageTotal > 100
                  ? `${percentageTotal}% allocated · ${percentageTotal - 100}% over`
                  : `${percentageTotal}% allocated · ${100 - percentageTotal}% remaining`}
            </span>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => {
              const percentage = Number(schedule[index]?.percentage) || 0;
              return (
                <div
                  key={field.id}
                  className="grid gap-3 border border-border bg-secondary/50 p-3 sm:grid-cols-[minmax(0,1fr)_92px_minmax(140px,0.8fr)_auto] sm:items-end"
                >
                  <label>
                    <span className="label">Milestone</span>
                    <input
                      className="input rounded-none border-border outline-none focus:border-border focus:ring-0"
                      placeholder="e.g. Design approval"
                      {...register(`paymentSchedule.${index}.description`)}
                    />
                  </label>
                  <label>
                    <span className="label">Share</span>
                    <span className="relative block">
                      <input
                        type="number"
                        min="1"
                        max="100"
                        className="input rounded-none border-border pr-7 outline-none focus:border-border focus:ring-0"
                        {...register(`paymentSchedule.${index}.percentage`, {
                          valueAsNumber: true,
                        })}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">
                        %
                      </span>
                    </span>
                  </label>
                  <label>
                    <span className="label flex items-center gap-1">
                      <CalendarDays size={12} /> Due date
                    </span>
                    <input
                      type="date"
                      className="input rounded-none border-border outline-none focus:border-border focus:ring-0"
                      {...register(`paymentSchedule.${index}.dueDate`)}
                    />
                  </label>
                  <div className="flex items-center justify-between gap-3 sm:pb-2">
                    <span className="text-xs font-medium text-white">
                      {formatMoney((total * percentage) / 100)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${field.description || `milestone ${index + 1}`}`}
                      disabled={fields.length <= 2}
                      onClick={() => remove(index)}
                      className="p-1.5 text-muted transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              append({
                percentage: 1,
                description: `Milestone ${fields.length + 1}`,
                dueDate: getValues("dueDate") || "",
              })
            }
            className="mt-4 inline-flex items-center gap-2 border border-border px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/5"
          >
            <Plus size={14} /> Add milestone
          </button>
          {!isScheduleValid && (
            <p role="status" className="mt-3 text-xs text-accent">
              Set valid milestone details and allocate exactly 100% to continue.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
