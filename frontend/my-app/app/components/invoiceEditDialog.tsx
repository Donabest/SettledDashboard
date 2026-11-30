"use client";

import { useCallback, useState, type SubmitEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";
import { updateInvoice } from "../services/invoiceApi";
import type { invoiceType } from "../types/invoiceType";
import { useActionFeedback } from "../context/actionFeedback";
import { useClickOutside } from "../hooks/useClickOutside";
import { Switch } from "./ui/switch";

type LineItem = { description: string; quantity: number; unitPrice: number };
type ScheduleItem = { percentage: number; description: string; dueDate: string };

function dateInputValue(value: string | Date) {
  return new Date(value).toISOString().slice(0, 10);
}

function dateAfter(value: string, days: number) {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export default function InvoiceEditDialog({
  invoice,
  onClose,
}: {
  invoice: invoiceType;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const [title, setTitle] = useState(invoice.title);
  const [dueDate, setDueDate] = useState(() => dateInputValue(invoice.dueDate));
  const [notes, setNotes] = useState(invoice.notes ?? "");
  const [terms, setTerms] = useState(invoice.terms.join("\n"));
  const [items, setItems] = useState<LineItem[]>(() =>
    invoice.items.map((item) => ({
      description: item.description,
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
    })),
  );
  const [splitPayment, setSplitPayment] = useState(invoice.splitPayment);
  const [schedule, setSchedule] = useState<ScheduleItem[]>(() =>
    invoice.paymentSchedule
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((payment) => ({
        percentage: Number(payment.percentage),
        description: payment.description,
        dueDate: dateInputValue(payment.dueDate),
      })),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [paid, setPaid] = useState(false);
  const closeFromOutside = useCallback(() => {
    if (!isSaving) onClose();
  }, [isSaving, onClose]);
  const dialogRef = useClickOutside(closeFromOutside);
  const percentageTotal = schedule.reduce(
    (sum, payment) => sum + payment.percentage,
    0,
  );
  const invalidItems =
    items.length === 0 ||
    items.some(
      (item) =>
        !item.description.trim() ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        !Number.isInteger(item.unitPrice) ||
        item.unitPrice < 1,
    );
  const invalidSchedule =
    splitPayment &&
    (schedule.length < 2 ||
      percentageTotal !== 100 ||
      schedule.some(
        (payment) =>
          !payment.description.trim() ||
          !payment.dueDate ||
          !Number.isInteger(payment.percentage) ||
          payment.percentage < 1 ||
          payment.percentage > 100,
      ));

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    try {
      await updateInvoice(invoice.id, {
        title: title.trim(),
        dueDate: new Date(`${dueDate}T00:00:00.000Z`).toISOString(),
        notes,
        terms: terms
          .split("\n")
          .map((term) => term.trim())
          .filter(Boolean),
        items,
        splitPayment,
        ...(splitPayment && {
          paymentSchedule: schedule.map((payment) => ({
            ...payment,
            dueDate: new Date(`${payment.dueDate}T00:00:00.000Z`).toISOString(),
          })),
        }),
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["invoice", invoice.id] }),
        queryClient.invalidateQueries({ queryKey: ["invoices"] }),
      ]);
      notify({
        tone: "success",
        title: "Invoice updated",
        description: `${invoice.invRef} was updated successfully.`,
      });
      onClose();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Please try again.";
      if (/paid|payment has been made/i.test(message)) setPaid(true);
      notify({
        tone: "error",
        title: "Couldn't update invoice",
        description: message,
      });
    } finally {
      setIsSaving(false);
    }
  }

  function toggleSplit(next: boolean) {
    setSplitPayment(next);
    if (next && schedule.length === 0) {
      const firstDate = dueDate || dateInputValue(new Date());
      setSchedule([
        { percentage: 50, description: "Upfront Deposit", dueDate: firstDate },
        {
          percentage: 50,
          description: "Final Balance",
          dueDate: dateAfter(firstDate, 30),
        },
      ]);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-invoice-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-border bg-card"
      >
        <div className="flex items-start justify-between border-b border-border px-5 py-4">
          <div>
            <h2 id="edit-invoice-title" className="text-base font-semibold text-white">
              Edit invoice
            </h2>
            <p className="mt-1 text-xs text-muted">
              Update invoice details, line items, and payment plan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close edit invoice dialog"
            className="p-1 text-muted hover:bg-white/5 hover:text-white"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={save} className="space-y-4 p-5">
          <label className="block space-y-1.5 text-xs text-muted">
            <span>Invoice title</span>
            <input
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none"
            />
          </label>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-white">Line items</p>
              <button
                type="button"
                onClick={() =>
                  setItems((current) => [
                    ...current,
                    { description: "", quantity: 1, unitPrice: 1 },
                  ])
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80"
              >
                <Plus size={14} /> Add item
              </button>
            </div>
            {items.map((item, index) => (
              <div
                key={index}
                className="grid gap-2 border border-border bg-secondary/40 p-3 sm:grid-cols-[minmax(0,1fr)_90px_130px_32px] sm:items-end"
              >
                <label className="space-y-1 text-[11px] text-muted">
                  <span>Description</span>
                  <input
                    required
                    value={item.description}
                    onChange={(event) =>
                      setItems((current) =>
                        current.map((row, rowIndex) =>
                          rowIndex === index
                            ? { ...row, description: event.target.value }
                            : row,
                        ),
                      )
                    }
                    className="w-full border border-border bg-secondary px-2.5 py-2 text-xs text-white outline-none"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-muted">
                  <span>Qty</span>
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={item.quantity}
                    onChange={(event) =>
                      setItems((current) =>
                        current.map((row, rowIndex) =>
                          rowIndex === index
                            ? { ...row, quantity: Number(event.target.value) }
                            : row,
                        ),
                      )
                    }
                    className="w-full border border-border bg-secondary px-2.5 py-2 text-xs text-white outline-none"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-muted">
                  <span>Unit price</span>
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={item.unitPrice}
                    onChange={(event) =>
                      setItems((current) =>
                        current.map((row, rowIndex) =>
                          rowIndex === index
                            ? { ...row, unitPrice: Number(event.target.value) }
                            : row,
                        ),
                      )
                    }
                    className="w-full border border-border bg-secondary px-2.5 py-2 text-xs text-white outline-none"
                  />
                </label>
                <button
                  type="button"
                  aria-label={`Remove line item ${index + 1}`}
                  disabled={items.length === 1}
                  onClick={() =>
                    setItems((current) =>
                      current.filter((_, rowIndex) => rowIndex !== index),
                    )
                  }
                  className="flex h-8 items-center justify-center text-muted hover:bg-red-400/10 hover:text-red-300 disabled:opacity-30"
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </section>

          <section className="space-y-3 border border-border p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-white">Split payment</p>
                <p className="mt-1 text-[11px] text-muted">
                  {splitPayment
                    ? "Collect the invoice in scheduled milestones."
                    : "The full balance is due in one payment."}
                </p>
              </div>
              <Switch
                checked={splitPayment}
                onCheckedChange={toggleSplit}
                aria-label="Enable split payments"
              />
            </div>
            {splitPayment && (
              <div className="space-y-2 border-t border-border pt-3">
                {schedule.map((payment, index) => (
                  <div
                    key={index}
                    className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_76px_145px_32px]"
                  >
                    <input
                      aria-label={`Milestone ${index + 1} description`}
                      value={payment.description}
                      onChange={(event) =>
                        setSchedule((current) =>
                          current.map((row, rowIndex) =>
                            rowIndex === index
                              ? { ...row, description: event.target.value }
                              : row,
                          ),
                        )
                      }
                      className="min-w-0 border border-border bg-secondary px-2.5 py-2 text-xs text-white outline-none"
                    />
                    <div className="relative">
                      <input
                        aria-label={`Milestone ${index + 1} percentage`}
                        type="number"
                        min="1"
                        max="100"
                        step="1"
                        value={payment.percentage}
                        onChange={(event) =>
                          setSchedule((current) =>
                            current.map((row, rowIndex) =>
                              rowIndex === index
                                ? {
                                    ...row,
                                    percentage: Number(event.target.value),
                                  }
                                : row,
                            ),
                          )
                        }
                        className="w-full border border-border bg-secondary px-2.5 py-2 pr-6 text-xs text-white outline-none"
                      />
                      <span className="pointer-events-none absolute right-2 top-2 text-xs text-muted">
                        %
                      </span>
                    </div>
                    <input
                      aria-label={`Milestone ${index + 1} due date`}
                      type="date"
                      value={payment.dueDate}
                      onChange={(event) =>
                        setSchedule((current) =>
                          current.map((row, rowIndex) =>
                            rowIndex === index
                              ? { ...row, dueDate: event.target.value }
                              : row,
                          ),
                        )
                      }
                      className="border border-border bg-secondary px-2 py-2 text-xs text-white outline-none"
                    />
                    <button
                      type="button"
                      aria-label={`Remove milestone ${index + 1}`}
                      disabled={schedule.length <= 2}
                      onClick={() =>
                        setSchedule((current) =>
                          current.filter((_, rowIndex) => rowIndex !== index),
                        )
                      }
                      className="flex h-8 items-center justify-center text-muted hover:bg-red-400/10 hover:text-red-300 disabled:opacity-30"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSchedule((current) => [
                        ...current,
                        {
                          percentage: 1,
                          description: "New milestone",
                          dueDate,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80"
                  >
                    <Plus size={14} /> Add milestone
                  </button>
                  <span
                    className={`text-xs font-semibold ${percentageTotal === 100 ? "text-primary" : "text-amber-300"}`}
                  >
                    {percentageTotal}% of 100%
                  </span>
                </div>
              </div>
            )}
          </section>

          <label className="block space-y-1.5 text-xs text-muted">
            <span>Due date</span>
            <input
              required
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="w-full border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none"
            />
          </label>
          <label className="block space-y-1.5 text-xs text-muted">
            <span>Note</span>
            <textarea
              rows={4}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="w-full resize-y border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none"
            />
          </label>
          <label className="block space-y-1.5 text-xs text-muted">
            <span>Terms and conditions (one per line)</span>
            <textarea
              rows={3}
              value={terms}
              onChange={(event) => setTerms(event.target.value)}
              className="w-full resize-y border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none"
            />
          </label>
          {paid && (
            <p role="alert" className="border border-amber-400/30 bg-amber-400/5 p-3 text-xs text-amber-200">
              This invoice has recorded payments and can no longer be changed.
            </p>
          )}
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="border border-border px-3 py-2 text-xs font-semibold text-muted hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || paid || !title.trim() || !dueDate || invalidItems || invalidSchedule}
              className="bg-primary px-3 py-2 text-xs font-semibold text-secondary disabled:opacity-50"
            >
              {isSaving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
