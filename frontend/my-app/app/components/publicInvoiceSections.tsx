import {
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { formatMoney } from "../utils/format";
import type { PublicInvoice } from "../services/invoiceApi";

function dateLabel(value: string | Date | null | undefined) {
  if (!value) return "â€”";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "â€”";
  return date.toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function PublicInvoiceSummary({
  invoice,
  invoiceRef,
  balanceDue,
}: {
  invoice: PublicInvoice;
  invoiceRef: string;
  balanceDue: number;
}) {
  const currency = invoice.businessSnapshot.currency || "NGN";
  const businessDetails = [
    invoice.businessSnapshot.businessAddress,
    invoice.businessSnapshot.businessEmail,
    invoice.businessSnapshot.businessPhone,
  ].filter((value): value is string => Boolean(value));
  const clientDetails = [
    invoice.clientSnapshot.address,
    [invoice.clientSnapshot.city, invoice.clientSnapshot.country]
      .filter(Boolean)
      .join(", "),
  ].filter((value): value is string => Boolean(value));

  return (
    <>
      <section className="grid gap-6 border-b border-border p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-8">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-white/65">
              {invoiceRef}
            </span>
            <span className="border border-border px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-muted">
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
        <div className="sm:min-w-48 sm:text-right">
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
        <Party
          label="Billed to"
          name={invoice.clientSnapshot.name}
          details={clientDetails}
          email={invoice.clientSnapshot.email}
        />
        <Party
          label="Billed from"
          name={invoice.businessSnapshot.businessName || "Your business"}
          details={businessDetails}
          email={invoice.businessSnapshot.businessEmail}
          phone={invoice.businessSnapshot.businessPhone}
        />
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-muted sm:col-span-2">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={13} /> Issued {dateLabel(invoice.issueDate)}
          </span>
          <span>
            {invoice.splitPayment ? "Split payment" : "Single payment"}
          </span>
        </div>
      </section>
    </>
  );
}

function Party({
  label,
  name,
  details,
  email,
  phone,
}: {
  label: string;
  name: string;
  details: string[];
  email?: string | null;
  phone?: string | null;
}) {
  return (
    <div>
      <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
        {label}
      </p>
      <p className="mt-2 text-sm font-semibold text-white">{name}</p>
      {email && (
        <p className="mt-1 flex items-center gap-2 break-all text-xs text-muted">
          <Mail size={13} /> {email}
        </p>
      )}
      {phone && (
        <p className="mt-1 flex items-center gap-2 break-all text-xs text-muted">
          <Phone size={13} /> {phone}
        </p>
      )}
      {details.map((line) => (
        <p
          key={line}
          className="mt-1 flex items-start gap-2 break-all text-xs text-muted"
        >
          <MapPin size={13} className="mt-0.5 shrink-0" /> {line}
        </p>
      ))}
    </div>
  );
}

export function PublicInvoiceItems({
  invoice,
  items,
  paidAmount,
}: {
  invoice: PublicInvoice;
  items: PublicInvoice["items"];
  paidAmount: number;
}) {
  const currency = invoice.businessSnapshot.currency || "NGN";
  return (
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
        <TotalRow
          label="Subtotal"
          value={formatMoney(invoice.subtotal, currency)}
        />
        {Number(invoice.discount) > 0 && (
          <TotalRow
            label={`Discount (${invoice.discount}%)`}
            value={`−${formatMoney(Number(invoice.subtotal) * Number(invoice.discount) / 100, currency)}`}
          />
        )}
        {Number(invoice.taxTotal) > 0 && (
          <TotalRow
            label={`Tax (${invoice.taxRate}%)`}
            value={formatMoney(invoice.taxTotal, currency)}
          />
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
  );
}

function TotalRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-muted">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

export function PublicInvoicePayment({
  invoice,
  schedule,
  paymentBase,
  hasOnlinePayments,
}: {
  invoice: PublicInvoice;
  schedule: PublicInvoice["paymentSchedule"];
  paymentBase: string;
  hasOnlinePayments: boolean;
}) {
  const currency = invoice.businessSnapshot.currency || "NGN";
  const business = invoice.businessSnapshot;
  const hasInstructions = Boolean(
    business.bankName ||
    business.accountName ||
    business.accountNumber ||
    business.BTCAddress ||
    business.paymentInstructions,
  );

  return (
    <section className="border-t border-border bg-secondary/30 p-5 sm:p-8">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-white">Payment</h2>
          <p className="mt-1 text-xs leading-5 text-muted">
            {invoice.status === "PAID"
              ? "This invoice has been paid."
              : hasOnlinePayments
                ? "Pay securely through Paystack. The payment will settle to the business account."
                : "Online payment is unavailable for this invoice. Use the payment instructions below or contact the business."}
          </p>
        </div>
        {invoice.status === "PAID" && (
          <CheckCircle2 size={18} className="shrink-0 text-primary" />
        )}
      </div>

      {invoice.status !== "PAID" &&
        invoice.splitPayment &&
        schedule.length > 0 && (
          <div className="mb-5 divide-y divide-border border-y border-border">
            {schedule.map((payment, index) => {
              const canPay = payment.status === "PENDING" && hasOnlinePayments;
              const href = `${paymentBase}?scheduleId=${encodeURIComponent(payment.id)}`;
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
                      {payment.percentage}% · Due {dateLabel(payment.dueDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-white">
                      {formatMoney(payment.amount, currency)}
                    </span>
                    {canPay ? (
                      <a
                        href={href}
                        className="inline-flex items-center gap-2 bg-primary px-3 py-2 text-xs font-semibold text-secondary hover:bg-primary/85"
                      >
                        <CreditCard size={14} /> Pay installment
                      </a>
                    ) : (
                      <span
                        className={`text-[10px] font-semibold uppercase ${
                          payment.status === "PAID"
                            ? "text-primary"
                            : "text-muted"
                        }`}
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
        )}

      {invoice.status !== "PAID" &&
        !invoice.splitPayment &&
        hasOnlinePayments && (
          <a
            href={paymentBase}
            className="mb-5 inline-flex items-center gap-2 bg-primary px-4 py-2.5 text-sm font-semibold text-secondary hover:bg-primary/85"
          >
            <CreditCard size={15} /> Pay invoice
          </a>
        )}

      {hasInstructions ? (
        <div className="mt-4 border border-border bg-card p-4">
          <h3 className="text-xs font-semibold text-white">
            {hasOnlinePayments
              ? "Other payment instructions"
              : "Payment instructions"}
          </h3>
          <div className="mt-2 space-y-1.5 text-xs leading-5 text-muted">
            {business.bankName && (
              <p>
                Bank: <span className="text-white/85">{business.bankName}</span>
              </p>
            )}
            {business.accountName && (
              <p>
                Account name:{" "}
                <span className="text-white/85">{business.accountName}</span>
              </p>
            )}
            {business.accountNumber && (
              <p>
                Account number:{" "}
                <span className="font-mono text-white/85">
                  {business.accountNumber}
                </span>
              </p>
            )}
            {business.BTCAddress && (
              <p>
                Bitcoin address:{" "}
                <span className="font-mono text-white/85">
                  {business.BTCAddress}
                </span>
              </p>
            )}
            {business.paymentInstructions && (
              <p className="whitespace-pre-line">
                {business.paymentInstructions}
              </p>
            )}
          </div>
        </div>
      ) : invoice.status !== "PAID" && !hasOnlinePayments ? (
        <p className="mt-4 border border-border bg-card p-4 text-xs leading-5 text-muted">
          Contact {business.businessName || "the business"}
          {business.businessEmail ? ` at ${business.businessEmail}` : ""}
          {business.businessPhone ? ` or ${business.businessPhone}` : ""} to
          arrange payment.
        </p>
      ) : null}
    </section>
  );
}
export function PublicInvoiceTerms({
  invoice,
  terms,
}: {
  invoice: PublicInvoice;
  terms: string[];
}) {
  if (!terms.length && !invoice.notes) return null;
  return (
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
          className={invoice.notes ? "mt-5 border-t border-border pt-5" : ""}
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
  );
}
