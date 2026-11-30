"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  CreditCard,
  FileText,
  Loader,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { API_URL } from "@/app/services/apiFetch";
import { getPublicInvoiceBySlug } from "@/app/services/invoiceApi";
import { formatMoney } from "@/app/utils/format";
import type { PublicInvoice } from "@/app/services/invoiceApi";

const statusStyles: Record<string, string> = {
  PAID: "border-primary/30 bg-primary/10 text-primary",
  UNPAID: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  PARTIALLY_PAID: "border-sky-400/30 bg-sky-400/10 text-sky-300",
};

function dateLabel(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function PublicInvoicePage() {
  const { slug } = useParams<{ slug: string }>();
  const [copied, setCopied] = useState(false);
  const { data, isPending, error } = useQuery({
    queryKey: ["public-invoice", slug],
    queryFn: () => getPublicInvoiceBySlug(slug),
    enabled: Boolean(slug),
    retry: false,
  });
  const invoice = data?.invoice;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  if (isPending) {
    return (
      <main className="grid min-h-full place-items-center bg-main text-muted">
        <Loader size={22} className="animate-spin" />
      </main>
    );
  }

  if (error || !invoice) {
    return (
      <main className="grid min-h-full place-items-center bg-main p-6 text-white">
        <div className="max-w-md border border-border bg-card p-8 text-center">
          <FileText size={24} className="mx-auto text-muted" />
          <h1 className="mt-4 text-lg font-semibold">Invoice unavailable</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            This invoice link may be invalid or no longer available. Contact the
            business that sent it if you need help.
          </p>
        </div>
      </main>
    );
  }

  return (
    <PublicInvoiceContent invoice={invoice} copied={copied} onCopy={copyLink} />
  );
}

function PublicInvoiceContent({
  invoice,
  copied,
  onCopy,
}: {
  invoice: PublicInvoice;
  copied: boolean;
  onCopy: () => void;
}) {
  const currency = invoice.businessSnapshot.currency || "NGN";
  const invoiceRef =
    invoice.invRef ||
    `${invoice.businessSnapshot.invoicePrefix}${invoice.businessSnapshot.invoiceNumber}`;
  const hasOnlinePayments =
    currency.toUpperCase() === "NGN" && Boolean(API_URL);
  const paymentBase = `${API_URL}/payments/initialize/${encodeURIComponent(invoice.id)}/pay`;
  const businessAddress = [
    invoice.businessSnapshot.businessAddress,
    invoice.businessSnapshot.businessEmail,
    invoice.businessSnapshot.businessPhone,
  ].filter(Boolean);
  const clientAddress = [
    invoice.clientSnapshot.address,
    [invoice.clientSnapshot.city, invoice.clientSnapshot.country]
      .filter(Boolean)
      .join(", "),
  ].filter(Boolean);
  const items = Array.isArray(invoice.items) ? invoice.items : [];
  const paymentSchedule = Array.isArray(invoice.paymentSchedule)
    ? invoice.paymentSchedule
    : [];
  const payments = Array.isArray(invoice.payments) ? invoice.payments : [];
  const terms = Array.isArray(invoice.terms) ? invoice.terms : [];
  const orderedSchedule = paymentSchedule
    .slice()
    .sort((a, b) => a.order - b.order);
  const paidAmount = payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0,
  );
  const balanceDue =
    invoice.status === "PAID"
      ? 0
      : invoice.splitPayment
        ? orderedSchedule
            .filter((payment) => payment.status !== "PAID")
            .reduce((sum, payment) => sum + Number(payment.amount), 0)
        : Math.max(0, Number(invoice.total) - paidAmount);

  return (
    <main className="min-h-full bg-main px-4 py-5 font-grotesk text-white sm:px-6 sm:py-9">
      <div className="mx-auto max-w-4xl">
        <header className="mb-5 flex items-center justify-between border-b border-border pb-4">
          <span className="font-unbounded text-sm font-bold tracking-tight text-white">
            Sett<span className="text-primary">✓</span>ed
          </span>
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-2 border border-border px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/5"
          >
            {copied ? <Check size={14} /> : <FileText size={14} />}
            {copied ? "Link copied" : "Copy invoice link"}
          </button>
        </header>

        <article className="overflow-hidden border border-border bg-card">
          <section className="grid gap-6 border-b border-border p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-white/65">
                  {invoiceRef}
                </span>
                <span
                  className={`border px-2 py-1 text-[9px] font-semibold uppercase tracking-wider ${statusStyles[invoice.status] ?? "border-border text-muted"}`}
                >
                  {invoice.status.replaceAll("_", " ")}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {invoice.title}
              </h1>
              <p className="mt-2 text-sm text-muted">
                From{" "}
                <span className="text-white/90">
                  {invoice.businessSnapshot.businessName || "Your business"}
                </span>
              </p>
            </div>
            <div className="sm:min-w-52 sm:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Amount due
              </p>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-white">
                {formatMoney(balanceDue, currency)}
              </p>
              <p className="mt-2 text-xs text-muted">
                Due {dateLabel(invoice.dueDate)}
              </p>
            </div>
          </section>

          <section className="grid gap-5 border-b border-border bg-secondary/40 p-5 sm:grid-cols-2 sm:px-8 sm:py-5">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                Billed to
              </p>
              <p className="mt-2 text-sm font-semibold text-white">
                {invoice.clientSnapshot.name}
              </p>
              {invoice.clientSnapshot.email && (
                <p className="mt-1 flex items-center gap-2 break-all text-xs text-muted">
                  <Mail size={13} /> {invoice.clientSnapshot.email}
                </p>
              )}
              {clientAddress.map((line) => (
                <p
                  key={line}
                  className="mt-1 flex items-start gap-2 text-xs text-muted"
                >
                  <MapPin size={13} className="mt-0.5 shrink-0" /> {line}
                </p>
              ))}
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                Billed from
              </p>
              <p className="mt-2 text-sm font-semibold text-white">
                {invoice.businessSnapshot.businessName || "Your business"}
              </p>
              {businessAddress.map((line) => (
                <p
                  key={line}
                  className="mt-1 flex items-center gap-2 break-all text-xs text-muted"
                >
                  {line === invoice.businessSnapshot.businessEmail ? (
                    <Mail size={13} className="shrink-0" />
                  ) : line === invoice.businessSnapshot.businessPhone ? (
                    <Phone size={13} className="shrink-0" />
                  ) : (
                    <MapPin size={13} className="shrink-0" />
                  )}
                  {line}
                </p>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-muted sm:col-span-2">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={13} /> Issued {dateLabel(invoice.issueDate)}
              </span>
              <span>
                {invoice.splitPayment ? "Split payment" : "Single payment"}
              </span>
            </div>
          </section>

          <section className="p-5 sm:p-8">
            <h2 className="text-sm font-semibold text-white">Invoice items</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-140 text-left text-sm">
                <thead className="border-b border-border text-[9px] font-bold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="py-3 pr-4">Description</th>
                    <th className="px-3 py-3 text-right">Qty</th>
                    <th className="px-3 py-3 text-right">Rate</th>
                    <th className="py-3 pl-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3.5 pr-4 font-medium text-white/90">
                        {item.description}
                      </td>
                      <td className="px-3 py-3.5 text-right text-xs text-muted">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-3.5 text-right text-xs text-muted">
                        {formatMoney(item.unitPrice, currency)}
                      </td>
                      <td className="py-3.5 pl-3 text-right text-xs font-semibold text-white">
                        {formatMoney(item.amount, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="ml-auto mt-5 max-w-xs space-y-2 text-xs">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatMoney(invoice.subtotal, currency)}</span>
              </div>
              {Number(invoice.discount) > 0 && (
                <div className="flex justify-between text-muted">
                  <span>Discount</span>
                  <span>−{formatMoney(invoice.discount, currency)}</span>
                </div>
              )}
              {Number(invoice.taxTotal) > 0 && (
                <div className="flex justify-between text-muted">
                  <span>Tax ({invoice.taxRate}%)</span>
                  <span>{formatMoney(invoice.taxTotal, currency)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-3 text-sm font-semibold text-white">
                <span>Total</span>
                <span>{formatMoney(invoice.total, currency)}</span>
              </div>
              {paidAmount > 0 && (
                <div className="flex justify-between text-primary">
                  <span>Paid so far</span>
                  <span>{formatMoney(paidAmount, currency)}</span>
                </div>
              )}
            </div>
          </section>

          <section className="border-t border-border bg-secondary/30 p-5 sm:p-8">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-white">Payment</h2>
                <p className="mt-1 text-xs text-muted">
                  {invoice.status === "PAID"
                    ? "This invoice has been paid."
                    : invoice.splitPayment
                      ? "Choose an available installment to continue."
                      : "Pay the invoice securely online or use the payment instructions."}
                </p>
              </div>
              {invoice.status === "PAID" && (
                <CheckCircle2 size={18} className="text-primary" />
              )}
            </div>

            {invoice.status !== "PAID" && invoice.splitPayment ? (
              <div className="divide-y divide-border border-y border-border">
                {orderedSchedule.map((payment, index) => {
                  const canPay =
                    payment.status === "PENDING" && hasOnlinePayments;
                  const paymentHref = `${paymentBase}?scheduleId=${encodeURIComponent(payment.id)}`;
                  return (
                    <div
                      key={payment.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-4"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">
                          {payment.description || `Installment ${index + 1}`}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {payment.percentage}% · Due{" "}
                          {dateLabel(payment.dueDate)}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-semibold text-white">
                          {formatMoney(payment.amount, currency)}
                        </span>
                        {canPay ? (
                          <a
                            href={paymentHref}
                            className="inline-flex items-center gap-2 bg-primary px-3 py-2 text-xs font-semibold text-secondary hover:bg-primary/85"
                          >
                            <CreditCard size={14} /> Pay installment
                          </a>
                        ) : (
                          <span
                            className={`text-[10px] font-semibold uppercase ${payment.status === "PAID" ? "text-primary" : "text-muted"}`}
                          >
                            {payment.status === "ON_HOLD"
                              ? "Upcoming"
                              : payment.status.replaceAll("_", " ")}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : invoice.status !== "PAID" ? (
              hasOnlinePayments ? (
                <a
                  href={paymentBase}
                  className="inline-flex items-center gap-2 bg-primary px-4 py-2.5 text-sm font-semibold text-secondary hover:bg-primary/85"
                >
                  <CreditCard size={15} /> Pay invoice
                </a>
              ) : (
                <p className="border border-border p-3 text-xs leading-5 text-muted">
                  Online payment is unavailable for {currency}. Please use the
                  payment instructions below or contact the business.
                </p>
              )
            ) : null}

            {(invoice.businessSnapshot.bankName ||
              invoice.businessSnapshot.accountName ||
              invoice.businessSnapshot.accountNumber ||
              invoice.businessSnapshot.BTCAddress ||
              invoice.businessSnapshot.paymentInstructions) && (
              <div className="mt-5 border border-border bg-card p-4">
                <h3 className="text-xs font-semibold text-white">
                  Payment instructions
                </h3>
                <div className="mt-2 space-y-1.5 text-xs leading-5 text-muted">
                  {invoice.businessSnapshot.bankName && (
                    <p>
                      Bank:{" "}
                      <span className="text-white/85">
                        {invoice.businessSnapshot.bankName}
                      </span>
                    </p>
                  )}
                  {invoice.businessSnapshot.accountName && (
                    <p>
                      Account name:{" "}
                      <span className="text-white/85">
                        {invoice.businessSnapshot.accountName}
                      </span>
                    </p>
                  )}
                  {invoice.businessSnapshot.accountNumber && (
                    <p>
                      Account number:{" "}
                      <span className="font-mono text-white/85">
                        {invoice.businessSnapshot.accountNumber}
                      </span>
                    </p>
                  )}
                  {invoice.businessSnapshot.BTCAddress && (
                    <p>
                      Bitcoin address:{" "}
                      <span className="font-mono text-white/85">
                        {invoice.businessSnapshot.BTCAddress}
                      </span>
                    </p>
                  )}
                  {invoice.businessSnapshot.paymentInstructions && (
                    <p className="whitespace-pre-line">
                      {invoice.businessSnapshot.paymentInstructions}
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>

          {(terms.length > 0 || invoice.notes) && (
            <section className="border-t border-border p-5 sm:p-8">
              {invoice.notes && (
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Note
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-white/80">
                    {invoice.notes}
                  </p>
                </div>
              )}
              {terms.length > 0 && (
                <div
                  className={
                    invoice.notes ? "mt-5 border-t border-border pt-5" : ""
                  }
                >
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Terms and conditions
                  </h2>
                  <ol className="mt-3 list-decimal space-y-2 pl-4 text-sm leading-6 text-white/80 marker:text-primary">
                    {terms.map((term, index) => (
                      <li key={`${index}-${term}`}>{term}</li>
                    ))}
                  </ol>
                </div>
              )}
            </section>
          )}
        </article>
        <p className="py-5 text-center text-[10px] text-muted">
          Invoice issued through Settled
        </p>
      </div>
    </main>
  );
}

export default PublicInvoicePage;
