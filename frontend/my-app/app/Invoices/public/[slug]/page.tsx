"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { FileText, Loader } from "lucide-react";
import PublicInvoiceShare from "@/app/components/publicInvoiceShare";
import {
  PublicInvoiceItems,
  PublicInvoicePayment,
  PublicInvoiceSummary,
  PublicInvoiceTerms,
} from "@/app/components/publicInvoiceSections";
import { API_URL } from "@/app/services/apiFetch";
import { getPublicInvoiceBySlug } from "@/app/services/invoiceApi";
import { PAYSTACK_ENABLED } from "@/app/config/features";

export default function PublicInvoicePage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, isPending, error } = useQuery({
    queryKey: ["public-invoice", slug],
    queryFn: () => getPublicInvoiceBySlug(slug),
    enabled: Boolean(slug),
    retry: false,
  });
  const invoice = data?.invoice;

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

  const items = Array.isArray(invoice.items) ? invoice.items : [];
  const schedule = Array.isArray(invoice.paymentSchedule)
    ? [...invoice.paymentSchedule].sort((a, b) => a.order - b.order)
    : [];
  const payments = Array.isArray(invoice.payments) ? invoice.payments : [];
  const terms = Array.isArray(invoice.terms) ? invoice.terms : [];
  const currency = invoice.businessSnapshot.currency || "NGN";
  const invoiceRef =
    invoice.invRef ||
    `${invoice.businessSnapshot.invoicePrefix}${invoice.businessSnapshot.invoiceNumber}`;
  const paidAmount = payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0,
  );
  const balanceDue =
    invoice.status === "PAID"
      ? 0
      : invoice.splitPayment
        ? schedule
            .filter((payment) => payment.status !== "PAID")
            .reduce((sum, payment) => sum + Number(payment.amount), 0)
        : Math.max(0, Number(invoice.total) - paidAmount);
  const hasOnlinePayments =
    PAYSTACK_ENABLED &&
    currency.toUpperCase() === "NGN" &&
    invoice.onlinePaymentAvailable &&
    Boolean(API_URL);
  const paymentBase = `${API_URL}/payments/initialize/${encodeURIComponent(invoice.id)}/pay`;

  return (
    <main className="min-h-full bg-main px-4 py-5 font-grotesk text-white sm:px-6 sm:py-9">
      <div className="mx-auto max-w-4xl">
        <header className="mb-5 flex items-center justify-between border-b border-border pb-4">
          <span className="font-unbounded text-sm font-bold tracking-tight text-white">
            Sett<span className="text-primary">âœ“</span>ed
          </span>
          <PublicInvoiceShare title={invoice.title} invoiceRef={invoiceRef} />
        </header>

        <article className="overflow-hidden border border-border bg-card">
          <PublicInvoiceSummary
            invoice={invoice}
            invoiceRef={invoiceRef}
            balanceDue={balanceDue}
          />
          <PublicInvoiceItems
            invoice={invoice}
            items={items}
            paidAmount={paidAmount}
          />
          <PublicInvoicePayment
            invoice={invoice}
            schedule={schedule}
            paymentBase={paymentBase}
            hasOnlinePayments={hasOnlinePayments}
          />
          <PublicInvoiceTerms invoice={invoice} terms={terms} />
        </article>
        <p className="py-5 text-center text-[10px] text-muted">
          Invoice issued through Settled
        </p>
      </div>
    </main>
  );
}
