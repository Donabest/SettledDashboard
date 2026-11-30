"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, CreditCard, Loader, Receipt, X } from "lucide-react";
import { useClickOutside } from "../hooks/useClickOutside";
import { formatMoney } from "../utils/format";
import {
  getPaymentInvoiceOptions,
  recordPayment,
} from "../services/paymentApi";

type PaymentInput = Parameters<typeof recordPayment>[1];

export default function RecordPaymentDialog({
  isSaving,
  error,
  onClose,
  onSubmit,
}: {
  isSaving: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (
    invoiceId: string,
    input: PaymentInput,
    scheduleId?: string,
  ) => Promise<void>;
}) {
  const [invoiceId, setInvoiceId] = useState("");
  const [invoiceSearch, setInvoiceSearch] = useState("");
  const [invoiceSearchInput, setInvoiceSearchInput] = useState("");
  const [scheduleId, setScheduleId] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentInput["paymentMethod"]>("BANK_TRANSFER");
  const [reference, setReference] = useState("");
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const closeFromOutside = useCallback(() => {
    if (!isSaving) onClose();
  }, [isSaving, onClose]);
  const dialogRef = useClickOutside(closeFromOutside);
  const {
    data,
    isPending,
    error: invoicesError,
  } = useQuery({
    queryKey: ["payment-invoice-options", invoiceSearch],
    queryFn: () => getPaymentInvoiceOptions(invoiceSearch),
  });
  const invoices = data?.data ?? [];
  const selectedInvoice = invoices.find((invoice) => invoice.id === invoiceId);
  const pendingSchedules = selectedInvoice?.splitPayment
    ? selectedInvoice.paymentSchedule.filter(
        (schedule) => schedule.status === "PENDING",
      )
    : [];
  const selectedSchedule = pendingSchedules.find(
    (schedule) => schedule.id === scheduleId,
  );

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedInvoice || (selectedInvoice.splitPayment && !selectedSchedule))
      return;
    await onSubmit(
      selectedInvoice.id,
      {
        paymentMethod,
        ...(reference.trim() ? { reference: reference.trim() } : {}),
      },
      selectedInvoice.splitPayment ? selectedSchedule?.id : undefined,
    );
  }

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-[2px]">
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-payment-title"
        className="my-auto w-full max-w-xl border border-border bg-card"
      >
        <header className="flex items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center border border-border bg-secondary text-muted">
              <CreditCard size={18} />
            </span>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                Transactions
              </p>
              <h2
                id="record-payment-title"
                className="mt-1 text-lg font-semibold text-white"
              >
                Record payment
              </h2>
              <p className="mt-1 text-xs text-muted">
                Choose the invoice this payment belongs to.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close record payment"
            className="p-1.5 text-muted hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
          <label className="block">
            <span className="label">Invoice</span>
            <input
              value={invoiceSearchInput}
              onChange={(event) => {
                const value = event.target.value.slice(0, 50);
                setInvoiceSearchInput(value);
                clearTimeout(searchTimer.current);
                searchTimer.current = setTimeout(() => {
                  setInvoiceSearch(value);
                  setInvoiceId("");
                  setScheduleId("");
                }, 350);
              }}
              placeholder="Search invoice or client..."
              className="input mb-2 rounded-none border-border outline-none"
              aria-label="Search unpaid invoices"
            />
            <select
              required
              value={invoiceId}
              onChange={(event) => {
                setInvoiceId(event.target.value);
                setScheduleId("");
              }}
              className="input rounded-none border-border outline-none"
            >
              <option value="">
                {isPending ? "Loading invoices…" : "Select an unpaid invoice"}
              </option>
              {invoices.map((invoice) => (
                <option key={invoice.id} value={invoice.id}>
                  {invoice.invRef || invoice.number} ·{" "}
                  {invoice.clientSnapshot.name} ·{" "}
                  {formatMoney(
                    invoice.total,
                    invoice.businessSnapshot.currency || "NGN",
                  )}
                </option>
              ))}
            </select>
          </label>

          {invoicesError && (
            <p role="alert" className="text-xs text-red-300">
              Couldn’t load invoices. {invoicesError.message}
            </p>
          )}
          {!isPending && !invoicesError && invoices.length === 0 && (
            <div className="border border-border bg-secondary/40 p-3 text-xs text-muted">
              {invoiceSearch
                ? "No matching unpaid invoices. "
                : "No unpaid invoices are available. "}
              <Link
                href="/Invoices/new"
                onClick={onClose}
                className="ml-1 inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                Create invoice <ArrowUpRight size={12} />
              </Link>
            </div>
          )}

          {selectedInvoice && (
            <div className="grid gap-3 border border-border bg-secondary/35 p-3 sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <Receipt size={14} className="mt-0.5 text-muted" />
                <span>
                  <span className="block text-[9px] uppercase tracking-wider text-muted">
                    Client
                  </span>
                  <span className="mt-1 block text-xs font-medium text-white">
                    {selectedInvoice.clientSnapshot.name}
                  </span>
                </span>
              </div>
              <div className="sm:text-right">
                <span className="block text-[9px] uppercase tracking-wider text-muted">
                  Selected amount
                </span>
                <span className="mt-1 block text-xs font-medium text-white">
                  {formatMoney(
                    selectedSchedule?.amount ?? selectedInvoice.total,
                    selectedInvoice.businessSnapshot.currency || "NGN",
                  )}
                </span>
              </div>
            </div>
          )}

          {selectedInvoice?.splitPayment && (
            <label className="block">
              <span className="label">Installment</span>
              <select
                required
                value={scheduleId}
                onChange={(event) => setScheduleId(event.target.value)}
                className="input rounded-none border-border outline-none"
              >
                <option value="">Select a due installment</option>
                {pendingSchedules.map((schedule) => (
                  <option key={schedule.id} value={schedule.id}>
                    {schedule.description} ·{" "}
                    {formatMoney(
                      schedule.amount,
                      selectedInvoice.businessSnapshot.currency || "NGN",
                    )}
                  </option>
                ))}
              </select>
              {pendingSchedules.length === 0 && (
                <span className="mt-1 block text-[10px] text-muted">
                  There are no pending installments available for this invoice.
                </span>
              )}
            </label>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Payment method</span>
              <select
                value={paymentMethod}
                onChange={(event) =>
                  setPaymentMethod(
                    event.target.value as PaymentInput["paymentMethod"],
                  )
                }
                className="input rounded-none border-border outline-none"
              >
                <option value="BANK_TRANSFER">Bank transfer</option>
                <option value="BITCOIN">Bitcoin</option>
                <option value="CASH">Cash</option>
                <option value="OTHER">Other</option>
              </select>
            </label>
            <label className="block">
              <span className="label">
                Reference{" "}
                <span className="font-normal normal-case text-muted">
                  (optional)
                </span>
              </span>
              <input
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                placeholder="Transaction reference"
                className="input rounded-none border-border outline-none"
              />
            </label>
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-300">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="border border-border px-4 py-2 text-xs font-semibold text-muted hover:bg-white/5 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isSaving ||
                isPending ||
                !selectedInvoice ||
                (selectedInvoice.splitPayment && !selectedSchedule)
              }
              className="inline-flex items-center gap-2 bg-primary px-4 py-2 text-xs font-semibold text-secondary hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <Loader size={13} className="animate-spin" />
              ) : (
                <CreditCard size={13} />
              )}
              {isSaving ? "Recording…" : "Record payment"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
