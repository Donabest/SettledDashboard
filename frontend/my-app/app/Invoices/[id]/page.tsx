"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Download,
  FileText,
  Loader,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { useGetInvoiceById } from "../useInvoice";
import { getAuthSession } from "../../services/authSessions";
import { API_URL } from "../../services/apiFetch";
import { sendInvoice } from "../../services/invoiceApi";
import { formatMoney, initials } from "../../utils/format";
import { avatarColor } from "../../utils/avatarColorPalette";
import { cn } from "../../lib/utils";
import { useActionFeedback } from "../../context/actionFeedback";

const invoiceStatusStyles: Record<string, string> = {
  PAID: "border-primary/30 bg-primary/10 text-primary",
  UNPAID: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  PARTIALLY_PAID: "border-sky-400/30 bg-sky-400/10 text-sky-300",
};

const scheduleStatusStyles: Record<string, string> = {
  PAID: "text-primary",
  PENDING: "text-amber-300",
  ON_HOLD: "text-muted",
};

function formatDate(value?: string | Date | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { invoice, isLoading, error } = useGetInvoiceById(id);
  const { notify } = useActionFeedback();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [hasSent, setHasSent] = useState(false);

  async function sendInvoiceToClient() {
    setIsSending(true);
    try {
      await sendInvoice(id);
      setHasSent(true);
      notify({
        tone: "success",
        title: "Invoice sent",
        description: `${invoice?.clientSnapshot.email} received the invoice and PDF attachment.`,
      });
    } catch (sendError) {
      notify({
        tone: "error",
        title: "Couldn't send invoice",
        description:
          sendError instanceof Error
            ? sendError.message
            : "Please try sending the invoice again.",
      });
    } finally {
      setIsSending(false);
    }
  }

  async function downloadPdf() {
    const token = getAuthSession();
    if (!token) {
      notify({
        tone: "error",
        title: "Sign in required",
        description:
          "Your session has expired. Sign in again to download this invoice.",
      });
      return;
    }

    if (!API_URL) {
      notify({
        tone: "error",
        title: "Download unavailable",
        description: "The invoice service is not configured.",
      });
      return;
    }

    setIsDownloading(true);
    try {
      const response = await fetch(
        `${API_URL}/invoices/${encodeURIComponent(id)}/pdf`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        },
      );

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new Error(
          errorBody?.message || `Request failed (${response.status})`,
        );
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.toLowerCase().includes("application/pdf")) {
        throw new Error("The invoice service did not return a PDF file.");
      }

      const pdf = await response.blob();
      const objectUrl = URL.createObjectURL(pdf);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `invoice-${invoice?.invRef || id}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

      notify({
        tone: "success",
        title: "Invoice downloaded",
        description: `${invoice?.invRef || "Invoice"} PDF is ready.`,
      });
    } catch (downloadError) {
      console.error("PDF download failed:", downloadError);

      const message =
        downloadError instanceof Error
          ? downloadError.message
          : typeof downloadError === "string"
            ? downloadError
            : ((downloadError as { message?: string })?.message ??
              "Couldn't download this invoice. Please try again.");

      notify({
        tone: "error",
        title: "PDF download failed",
        description: message,
      });
    } finally {
      setIsDownloading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center text-muted">
        <Loader size={20} className="animate-spin" />
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="dashboard-scrollbar flex-1 overflow-auto p-4 font-grotesk">
        <div className="mx-auto max-w-7xl py-6">
          <Link
            href="/Invoices"
            className="inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-white"
          >
            <ArrowLeft size={15} /> Back to invoices
          </Link>
          <div className="mt-5 border border-border bg-card px-5 py-16 text-center">
            <FileText size={24} className="mx-auto text-muted" />
            <p className="mt-3 text-sm font-medium text-white">
              Couldn&apos;t load this invoice
            </p>
            <p className="mt-1 text-xs text-muted">
              {error?.message ?? "The invoice may have been removed."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currency = invoice.businessSnapshot.currency || "USD";
  const invoiceRef =
    invoice.invRef ||
    `${invoice.businessSnapshot.invoicePrefix}${invoice.businessSnapshot.invoiceNumber}`;
  const location = [
    invoice.clientSnapshot.address,
    [invoice.clientSnapshot.city, invoice.clientSnapshot.country]
      .filter(Boolean)
      .join(", "),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="dashboard-scrollbar flex-1 overflow-auto p-4 font-grotesk">
      <div className="mx-auto max-w-7xl py-5 sm:py-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/Invoices"
            className="inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-white"
          >
            <ArrowLeft size={15} /> Invoices
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={downloadPdf}
              disabled={isDownloading}
              className="inline-flex items-center gap-2 border border-border px-3 py-2 text-xs font-semibold text-white transition-colors cursor-pointer hover:bg-primary/5 disabled:cursor-wait disabled:opacity-60"
            >
              <Download size={14} />
              {isDownloading ? "Preparing PDF…" : "Download PDF"}
            </button>
            <button
              type="button"
              onClick={sendInvoiceToClient}
              disabled={isSending || hasSent}
              className="inline-flex items-center gap-2 bg-primary px-3 py-2 text-xs font-semibold text-secondary transition-colors cursor-pointer hover:bg-primary/85 disabled:cursor-wait disabled:opacity-60"
            >
              <Send size={14} />
              {isSending
                ? "Sending…"
                : hasSent
                  ? "Sent to client"
                  : "Send to client"}
            </button>
          </div>
        </div>

        <section className="overflow-hidden border border-border bg-card">
          <div className="grid gap-6 bg-card p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-white/70">
                  {invoiceRef}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 border px-2 py-1 text-[9px] font-semibold uppercase tracking-wide",
                    invoiceStatusStyles[invoice.status],
                  )}
                >
                  <i className="h-1.5 w-1.5 rounded-full bg-current" />
                  {invoice.status.replaceAll("_", " ")}
                </span>
                {invoice.isOverdue && invoice.status !== "PAID" && (
                  <span className="border border-red-400/30 bg-red-400/10 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-red-400">
                    Overdue
                  </span>
                )}
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {invoice.title}
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                Billed to{" "}
                <span className="text-white/80">
                  {invoice.clientSnapshot.name}
                </span>
              </p>
            </div>
            <div className="sm:min-w-52 sm:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Invoice total
              </p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {formatMoney(invoice.total, currency)}
              </p>
              <p className="mt-1.5 text-xs text-muted">
                Due {formatDate(invoice.dueDate)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-7 gap-y-2 border-y border-border bg-secondary/45 px-5 py-3 text-[11px] text-muted sm:px-7">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={13} /> Issued {formatDate(invoice.issueDate)}
            </span>
            <span>
              {invoice.splitPayment
                ? `${invoice.paymentSchedule.length} payment milestones`
                : "Full payment"}
            </span>
            <span>
              {invoice.payments.length} payment
              {invoice.payments.length === 1 ? "" : "s"} recorded
            </span>
          </div>

          <div className="grid items-start xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.8fr)]">
            <div className="min-w-0 divide-y divide-border xl:border-r xl:border-border">
              <section className="p-5 sm:p-7">
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Line items
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      {invoice.items.length} item
                      {invoice.items.length === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-120 text-left text-sm">
                    <thead className="border-b border-border text-[9px] font-bold uppercase tracking-wider text-muted">
                      <tr>
                        <th className="py-3 pr-4">Description</th>
                        <th className="px-3 py-3 text-right">Qty</th>
                        <th className="px-3 py-3 text-right">Rate</th>
                        <th className="py-3 pl-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {invoice.items.map((item) => (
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
                    <span>Total due</span>
                    <span className="text-primary">
                      {formatMoney(invoice.total, currency)}
                    </span>
                  </div>
                </div>
              </section>

              <section className="p-5 sm:p-7">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Payment schedule
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      {invoice.splitPayment
                        ? "Milestones and amounts due"
                        : "One-time payment for this invoice"}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                    {invoice.splitPayment ? "Split" : "Single payment"}
                  </span>
                </div>
                <div className="divide-y divide-border/70 border-y border-border">
                  {invoice.splitPayment && invoice.paymentSchedule.length ? (
                    invoice.paymentSchedule
                      .slice()
                      .sort((a, b) => a.order - b.order)
                      .map((payment, index) => (
                        <div
                          key={payment.id}
                          className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_100px_120px_78px] sm:items-center"
                        >
                          <div>
                            <p className="text-xs font-medium text-white/90">
                              {payment.description || `Milestone ${index + 1}`}
                            </p>
                            <p className="mt-1 text-[10px] text-muted">
                              {payment.percentage}% of invoice
                            </p>
                          </div>
                          <p className="text-[11px] text-muted">
                            {formatDate(payment.dueDate)}
                          </p>
                          <p className="text-xs font-semibold text-white">
                            {formatMoney(payment.amount, currency)}
                          </p>
                          <span
                            className={cn(
                              "w-fit text-[10px] font-semibold uppercase",
                              scheduleStatusStyles[payment.status] ??
                                "text-muted",
                            )}
                          >
                            {payment.status.replaceAll("_", " ")}
                          </span>
                        </div>
                      ))
                  ) : (
                    <div className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_100px_120px_78px] sm:items-center">
                      <div>
                        <p className="text-xs font-medium text-white/90">
                          Full payment
                        </p>
                        <p className="mt-1 text-[10px] text-muted">
                          One-time invoice payment
                        </p>
                      </div>
                      <p className="text-[11px] text-muted">
                        {formatDate(invoice.dueDate)}
                      </p>
                      <p className="text-xs font-semibold text-white">
                        {formatMoney(invoice.total, currency)}
                      </p>
                      <span className="text-[10px] font-semibold uppercase text-amber-300">
                        {invoice.status === "PAID" ? "Paid" : "Pending"}
                      </span>
                    </div>
                  )}
                </div>
              </section>

              {invoice.payments.length > 0 && (
                <section className="p-5 sm:p-7">
                  <div className="mb-3">
                    <h2 className="text-sm font-semibold text-white">
                      Payment history
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      Transactions recorded against this invoice
                    </p>
                  </div>
                  <div className="divide-y divide-border/70 border-y border-border">
                    {invoice.payments.map((payment) => (
                      <div
                        key={payment.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-mono text-[11px] text-white/80">
                            {payment.reference}
                          </p>
                          <p className="mt-1 text-[10px] text-muted">
                            {payment.channel || "Payment"} ·{" "}
                            {payment.status.replaceAll("_", " ")}
                          </p>
                        </div>
                        <p className="text-xs font-semibold text-white">
                          {formatMoney(payment.amount, currency)}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <aside className="divide-y divide-border">
              <section className="p-5 sm:p-6">
                <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                  Billed to
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ring-inset",
                      avatarColor(invoice.clientId),
                    )}
                  >
                    {initials(invoice.clientSnapshot.name)}
                  </span>
                  <p className="text-sm font-semibold text-white">
                    {invoice.clientSnapshot.name}
                  </p>
                </div>
                <div className="mt-4 space-y-2 text-xs text-muted">
                  {invoice.clientSnapshot.email && (
                    <p className="flex items-center gap-2 break-all">
                      <Mail size={13} className="shrink-0" />
                      {invoice.clientSnapshot.email}
                    </p>
                  )}
                  {invoice.clientSnapshot.phone && (
                    <p className="flex items-center gap-2">
                      <Phone size={13} className="shrink-0" />
                      {invoice.clientSnapshot.phone}
                    </p>
                  )}
                  {location && (
                    <p className="flex items-start gap-2">
                      <MapPin size={13} className="mt-0.5 shrink-0" />
                      {location}
                    </p>
                  )}
                </div>
              </section>

              <section className="p-5 sm:p-6">
                <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                  Billed from
                </p>
                <p className="mt-3 text-sm font-semibold text-white">
                  {invoice.businessSnapshot.businessName || "Your business"}
                </p>
                <div className="mt-2 space-y-2 text-xs text-muted">
                  {invoice.businessSnapshot.businessAddress && (
                    <p className="flex items-start gap-2">
                      <MapPin size={13} className="mt-0.5 shrink-0" />
                      {invoice.businessSnapshot.businessAddress}
                    </p>
                  )}
                  {invoice.businessSnapshot.businessEmail && (
                    <p className="flex items-center gap-2 break-all">
                      <Mail size={13} className="shrink-0" />
                      {invoice.businessSnapshot.businessEmail}
                    </p>
                  )}
                  {invoice.businessSnapshot.businessPhone && (
                    <p className="flex items-center gap-2">
                      <Phone size={13} className="shrink-0" />
                      {invoice.businessSnapshot.businessPhone}
                    </p>
                  )}
                </div>
                {(invoice.businessSnapshot.bankName ||
                  invoice.businessSnapshot.accountName ||
                  invoice.businessSnapshot.accountNumber ||
                  invoice.businessSnapshot.paymentInstructions) && (
                  <details className="group mt-4 border-t border-border pt-3">
                    <summary className="cursor-pointer list-none text-xs font-medium text-white/80 marker:hidden">
                      Payment instructions
                      <span className="ml-2 text-[10px] text-muted group-open:hidden">
                        Show
                      </span>
                      <span className="ml-2 hidden text-[10px] text-muted group-open:inline">
                        Hide
                      </span>
                    </summary>
                    <div className="mt-3 space-y-2 text-xs text-muted">
                      {invoice.businessSnapshot.bankName && (
                        <p>
                          Bank:{" "}
                          <span className="text-white/90">
                            {invoice.businessSnapshot.bankName}
                          </span>
                        </p>
                      )}
                      {invoice.businessSnapshot.accountName && (
                        <p>
                          Account name:{" "}
                          <span className="text-white/90">
                            {invoice.businessSnapshot.accountName}
                          </span>
                        </p>
                      )}
                      {invoice.businessSnapshot.accountNumber && (
                        <p>
                          Account number:{" "}
                          <span className="font-mono text-white/90">
                            {invoice.businessSnapshot.accountNumber}
                          </span>
                        </p>
                      )}
                      {invoice.businessSnapshot.paymentInstructions && (
                        <p className="leading-5">
                          {invoice.businessSnapshot.paymentInstructions}
                        </p>
                      )}
                    </div>
                  </details>
                )}
              </section>

              {(invoice.terms.length > 0 || invoice.notes) && (
                <section className="p-5 sm:p-6">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                    Terms & note
                  </p>
                  {invoice.terms.length > 0 && (
                    <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-5 text-white/75 marker:text-primary">
                      {invoice.terms.map((term, index) => (
                        <li key={`${term}-${index}`}>{term}</li>
                      ))}
                    </ol>
                  )}
                  {invoice.notes && (
                    <p
                      className={cn(
                        "whitespace-pre-line text-xs leading-5 text-white/75",
                        invoice.terms.length > 0 &&
                          "mt-4 border-t border-border pt-3",
                      )}
                    >
                      {invoice.notes}
                    </p>
                  )}
                </section>
              )}
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}
