"use client";

import { useCallback } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  X,
} from "lucide-react";
import { useClickOutside } from "../hooks/useClickOutside";
import { formatMoney } from "../utils/format";
import type { PaymentRecord } from "../services/paymentApi";

const statusStyles: Record<PaymentRecord["status"], string> = {
  SUCCESS: "border-primary/30 bg-primary/10 text-primary",
  PENDING: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  FAILED: "border-red-400/30 bg-red-400/10 text-red-300",
};

export default function PaymentDetailsDialog({
  payment,
  onClose,
}: {
  payment: PaymentRecord;
  onClose: () => void;
}) {
  const closeFromOutside = useCallback(() => onClose(), [onClose]);
  const dialogRef = useClickOutside(closeFromOutside);
  const currency = payment.invoice.businessSnapshot.currency || "NGN";
  const date = new Date(payment.createdAt);
  const formattedDate = Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-[2px]">
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-detail-title"
        className="my-auto w-full max-w-lg border border-border bg-card"
      >
        <header className="flex items-start justify-between gap-4 border-b border-border p-5">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
              Payment details
            </p>
            <h2
              id="payment-detail-title"
              className="mt-1 break-all font-mono text-sm font-semibold text-white"
            >
              {payment.reference}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment details"
            className="p-1.5 text-muted hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>
        </header>

        <div className="p-5">
          <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-muted">
                Amount
              </p>
              <p className="mt-1 text-2xl font-semibold text-white">
                {formatMoney(payment.amount, currency)}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-semibold uppercase ${statusStyles[payment.status]}`}
            >
              {payment.status === "SUCCESS" ? (
                <CheckCircle2 size={12} />
              ) : (
                <Clock3 size={12} />
              )}
              {payment.status}
            </span>
          </div>

          <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <Detail label="Payment date" value={formattedDate} />
            <Detail
              label="Method"
              value={(
                payment.paymentMethod ||
                payment.channel ||
                "Not provided"
              ).replaceAll("_", " ")}
            />
            <Detail
              label="Client"
              value={payment.invoice.clientSnapshot.name}
            />
            <Detail
              label="Invoice"
              value={payment.invoice.invRef || payment.invoice.number}
            />
            {payment.paymentSchedule && (
              <Detail
                label="Installment"
                value={payment.paymentSchedule.description}
              />
            )}
          </dl>

          <div className="mt-5 border border-border bg-secondary/35 p-3">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-muted">
              Invoice
            </p>
            <p className="mt-1 text-sm font-medium text-white">
              {payment.invoice.title}
            </p>
            <p className="mt-1 text-xs text-muted">
              {payment.invoice.clientSnapshot.email}
            </p>
          </div>
        </div>

        <footer className="flex justify-end gap-2 border-t border-border p-5">
          <button
            type="button"
            onClick={onClose}
            className="border border-border px-4 py-2 text-xs font-semibold text-muted hover:bg-white/5 hover:text-white"
          >
            Close
          </button>
          <Link
            href={`/Invoices/${encodeURIComponent(payment.invoiceId)}`}
            onClick={onClose}
            className="inline-flex items-center gap-2 bg-primary px-4 py-2 text-xs font-semibold text-secondary hover:bg-primary/85"
          >
            <CreditCard size={13} /> View invoice <ArrowUpRight size={13} />
          </Link>
        </footer>
      </section>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[9px] font-semibold uppercase tracking-wider text-muted">
        {label}
      </dt>
      <dd className="mt-1 text-xs text-white/90">{value}</dd>
    </div>
  );
}
