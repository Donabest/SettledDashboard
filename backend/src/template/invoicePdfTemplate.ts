import type { invoice } from "../../generated/prisma/client.ts";

type InvoiceWithRelations = invoice & {
  user: {
    userSettings: { paystackSubaccountCode: string | null } | null;
  };
  items: {
    id: string;
    description: string;
    quantity: unknown;
    unitPrice: unknown;
    amount: unknown;
  }[];
  paymentSchedule: {
    id: string;
    percentage: unknown;
    amount: unknown;
    description: string;
    dueDate: Date | null;
    status: string;
    order: number;
  }[];
  payments: {
    id: string;
    reference: string;
    amount: unknown;
    status: string;
    channel: string | null;
  }[];
};

const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const invoiceTemplate = (invoice: InvoiceWithRelations) => {
  const business = (invoice.businessSnapshot ?? {}) as {
    currency?: string;
    businessName?: string | null;
    businessEmail?: string | null;
    businessPhone?: string | null;
    businessAddress?: string | null;
    invoicePrefix?: string;
    bankName?: string | null;
    accountName?: string | null;
    accountNumber?: string | null;
    BTCAddress?: string | null;
    paymentInstructions?: string | null;
  };
  const client = (invoice.clientSnapshot ?? {}) as {
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    country?: string | null;
  };

  const currency = business.currency || "NGN";
  const apiBaseUrl = (
    process.env.API_URL ||
    process.env.BACKEND_URL ||
    ""
  ).replace(/\/$/, "");
  const canUsePaystack =
    currency.toUpperCase() === "NGN" &&
    invoice.status !== "PAID" &&
    Boolean(invoice.user.userSettings?.paystackSubaccountCode) &&
    Boolean(apiBaseUrl);
  const paymentLink = (scheduleId?: string) => {
    if (!canUsePaystack) return "";
    const url = new URL(
      `/api/v1/payments/initialize/${encodeURIComponent(invoice.id)}/pay`,
      `${apiBaseUrl}/`,
    );
    if (scheduleId) url.searchParams.set("scheduleId", scheduleId);
    return url.toString();
  };
  const formatMoney = (value: unknown) => {
    const amount = Number(value ?? 0);
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
      }).format(Number.isFinite(amount) ? amount : 0);
    } catch {
      return `${currency} ${Number.isFinite(amount) ? amount.toFixed(2) : "0.00"}`;
    }
  };
  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return "—";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "—";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(parsed);
  };
  const text = (value: unknown) => escapeHtml(value);
  const businessName = business.businessName || "Your business";
  const invoiceNumber = `${business.invoicePrefix || "INV-"}${invoice.number}`;
  const businessDetails = [
    business.businessAddress,
    business.businessEmail,
    business.businessPhone,
  ].filter(Boolean);
  const clientDetails = [
    client.address,
    [client.city, client.country].filter(Boolean).join(", "),
    client.email,
    client.phone,
  ].filter(Boolean);
  const itemRows = invoice.items
    .map(
      (item, index) => `
    <tr>
      <td class="number">${String(index + 1).padStart(2, "0")}</td>
      <td>${text(item.description)}</td>
      <td class="center">${text(item.quantity)}</td>
      <td class="numeric">${formatMoney(item.unitPrice)}</td>
      <td class="numeric strong">${formatMoney(item.amount)}</td>
    </tr>`,
    )
    .join("");
  const scheduleRows = invoice.paymentSchedule
    .map((schedule) => {
      const href =
        schedule.status === "PENDING" ? paymentLink(schedule.id) : "";
      return `<tr>
      <td><strong>${text(schedule.description)}</strong><span class="subline">${text(schedule.percentage)}% of invoice</span></td>
      <td>${formatDate(schedule.dueDate)}</td>
      <td class="numeric">${formatMoney(schedule.amount)}</td>
      <td class="center"><span class="status status-${text(schedule.status.toLowerCase())}">${text(schedule.status.replaceAll("_", " "))}</span></td>
      <td class="center">${href ? `<a class="pay-link" href="${text(href)}">Pay now</a>` : "—"}</td>
    </tr>`;
    })
    .join("");
  const fullPaymentRows = invoice.paymentSchedule.length
    ? ""
    : `<tr><td><strong>Full payment</strong><span class="subline">One-time invoice payment</span></td><td>${formatDate(invoice.dueDate)}</td><td class="numeric">${formatMoney(invoice.total)}</td><td class="center"><span class="status status-${invoice.status === "PAID" ? "paid" : "pending"}">${invoice.status === "PAID" ? "Paid" : invoice.status === "PARTIALLY_PAID" ? "Partially paid" : "Pending"}</span></td><td class="center">${invoice.status !== "PAID" && paymentLink() ? `<a class="pay-link" href="${text(paymentLink())}">Pay now</a>` : "—"}</td></tr>`;
  const paymentDetails = [
    business.bankName &&
      `<li><strong>Bank:</strong> ${text(business.bankName)}</li>`,
    business.accountName &&
      `<li><strong>Account name:</strong> ${text(business.accountName)}</li>`,
    business.accountNumber &&
      `<li><strong>Account number:</strong> ${text(business.accountNumber)}</li>`,
    business.BTCAddress &&
      `<li><strong>Bitcoin address:</strong> ${text(business.BTCAddress)}</li>`,
    business.paymentInstructions &&
      `<li>${text(business.paymentInstructions)}</li>`,
  ]
    .filter(Boolean)
    .join("");
  const terms = (invoice.terms ?? []).filter(
    (term): term is string =>
      typeof term === "string" && term.trim().length > 0,
  );
  const termsList = terms.map((term) => `<li>${text(term)}</li>`).join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${text(invoiceNumber)}</title>
  <style>
    * { box-sizing: border-box; }
    @page { size: A4; margin: 18mm 17mm; }
    body { margin: 0; color: #292524; font: 10pt/1.5 "Bricolage Grotesque", "Segoe UI", Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    main { width: 100%; max-width: 790px; margin: 0 auto; }
    .top { display: flex; justify-content: space-between; align-items: center; gap: 32px; padding: 12px 0 26px; border-bottom: 3px solid #44403c; }
    h1 { margin: 0; font-size: 24pt; line-height: 1.15; letter-spacing: -.7px; overflow-wrap: anywhere; }
    .invoice-meta { min-width: 190px; text-align: right; }
    .invoice-meta h2 { margin: 0 0 6px; font-size: 19pt; font-weight: 500; letter-spacing: 1.8px; }
    .muted { color: #78716c; }
    .meta-line { margin: 2px 0; font-size: 9pt; }
    .parties { display: flex; gap: 36px; margin: 28px 0 34px; }
    .party { width: 50%; min-width: 0; }
    .eyebrow { margin: 0 0 8px; padding-bottom: 7px; border-bottom: 1px solid #d6d3d1; color: #a8a29e; font-size: 8pt; font-weight: 700; letter-spacing: 1.3px; }
    .party-name { margin: 0 0 4px; font-weight: 700; font-size: 11pt; }
    .party p { margin: 2px 0; overflow-wrap: anywhere; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    thead { background: #000; color: #fff; }
    th { padding: 10px 9px; text-align: left; font-size: 8.5pt; font-weight: 600; }
    td { padding: 12px 9px; border-bottom: 1px solid #e7e5e4; vertical-align: top; overflow-wrap: anywhere; }
    .items th:nth-child(1) { width: 7%; } .items th:nth-child(2) { width: 39%; } .items th:nth-child(3) { width: 10%; }
    .items th:nth-child(4) { width: 21%; } .items th:nth-child(5) { width: 23%; }
    .center { text-align: center; } .numeric { text-align: right; white-space: nowrap; } .number { color: #77817c; }
    .strong { font-weight: 700; }
    .totals { width: 280px; margin: 22px 0 0 auto; }
    .total-line { display: flex; justify-content: space-between; gap: 16px; padding: 5px 0; }
    .total-line.final { margin-top: 6px; padding-top: 11px; border-top: 1px solid #9ba9a1; font-size: 12pt; font-weight: 700; }
    .schedule { margin-top: 35px; padding: 18px; border: 1px solid #e7e5e4; background: rgba(245,245,244,.55); break-inside: avoid; }
    .section-title { margin: 0 0 12px; font-size: 9pt; letter-spacing: 1px; }
    .schedule th { padding: 8px 7px; background: transparent; color: #57534e; border-bottom: 1px solid #d6d3d1; }
    .schedule td { padding: 10px 7px; font-size: 8.5pt; }
    .schedule th:nth-child(1) { width: 34%; } .schedule th:nth-child(2) { width: 18%; } .schedule th:nth-child(3) { width: 16%; } .schedule th:nth-child(4) { width: 16%; } .schedule th:nth-child(5) { width: 16%; }
    .subline { display: block; margin-top: 3px; color: #78716c; font-size: 8pt; }
    .status { display: inline-block; padding: 2px 10px; background: #e7e5e4; color: #44403c; font-size: 7.5pt; white-space: nowrap; }
    .status-paid { background: #dcfce7; color: #166534; } .status-pending { background: #fef3c7; color: #854d0e; } .status-on_hold { background: #d6d3d1; color: #44403c; }
    .pay-link { display: inline-block; padding: 3px 10px; background: #292524; color: #fff; font-size: 8pt; text-decoration: none; white-space: nowrap; }
    .bottom { display: flex; gap: 28px; margin-top: 30px; break-inside: avoid; }
    .bottom section { flex: 1; min-width: 0; }
    .bottom ul { margin: 0; padding: 0; list-style: none; }
    .bottom li { margin: 4px 0; font-size: 8.5pt; overflow-wrap: anywhere; }
    .terms-list { padding-left: 18px !important; list-style: disc !important; }
    .notes { white-space: pre-line; overflow-wrap: anywhere; }
    footer { margin-top: 30px; padding-top: 12px; border-top: 1px solid #e0e6e2; text-align: center; color: #77817c; font-size: 8.5pt; }
    @media print { main { max-width: none; } tr { break-inside: avoid; } }
  </style>
</head>
<body>
  <main>
    <header class="top">
      <div><h1>${text(businessName)}</h1></div>
      <div class="invoice-meta"><h2>INVOICE</h2><p class="meta-line muted">Invoice No: <strong>${text(invoiceNumber)}</strong></p><p class="meta-line muted">Issued: ${formatDate(invoice.issueDate)}</p><p class="meta-line muted">Due: ${formatDate(invoice.dueDate)}</p><p class="meta-line muted">Status: <strong>${text(invoice.status.replaceAll("_", " "))}</strong></p></div>
    </header>
    <section class="parties">
      <div class="party"><h3 class="eyebrow">BILLED FROM</h3><p class="party-name">${text(businessName)}</p>${businessDetails.map((detail) => `<p class="muted">${text(detail)}</p>`).join("")}</div>
      <div class="party"><h3 class="eyebrow">BILLED TO</h3><p class="party-name">${text(client.name || "Client")}</p>${clientDetails.map((detail) => `<p class="muted">${text(detail)}</p>`).join("")}</div>
    </section>
    <table class="items"><thead><tr><th>#</th><th>Description</th><th class="center">Qty</th><th class="numeric">Unit price</th><th class="numeric">Amount</th></tr></thead><tbody>${itemRows || '<tr><td colspan="5" class="muted">No line items</td></tr>'}</tbody></table>
    <section class="totals">
      <div class="total-line"><span>Subtotal</span><strong>${formatMoney(invoice.subtotal)}</strong></div>
      ${Number(invoice.discount) ? `<div class="total-line"><span>Discount (${text(invoice.discount)}%)</span><strong>−${formatMoney(Number(invoice.subtotal) * Number(invoice.discount) / 100)}</strong></div>` : ""}
      ${Number(invoice.taxTotal) ? `<div class="total-line"><span>Tax (${text(invoice.taxRate)}%)</span><strong>${formatMoney(invoice.taxTotal)}</strong></div>` : ""}
      <div class="total-line final"><span>Total due</span><span>${formatMoney(invoice.total)}</span></div>
    </section>
    <section class="schedule"><h2 class="section-title">AGREED PAYMENT SCHEDULE <span class="muted">(${invoice.splitPayment ? `${invoice.paymentSchedule.reduce((sum, entry) => sum + Number(entry.percentage), 0)}% split` : "100% full payment"})</span></h2><table><thead><tr><th>Milestone / phase</th><th>Due date</th><th class="numeric">Amount</th><th class="center">Status</th><th class="center">Pay link</th></tr></thead><tbody>${scheduleRows || fullPaymentRows}</tbody></table></section>
    <section class="bottom">
      ${paymentDetails ? `<section><h3 class="eyebrow">PAYMENT DETAILS</h3><ul>${paymentDetails}</ul></section>` : ""}
      ${termsList ? `<section><h3 class="eyebrow">TERMS &amp; NOTES</h3><ul class="terms-list">${termsList}</ul></section>` : ""}
    </section>
    ${invoice.notes ? `<footer class="notes">${text(invoice.notes)}</footer>` : ""}
  </main>
</body>
</html>`;
};
