import type { invoice } from "../../generated/prisma/client.ts";

type InvoiceWithRelations = invoice & {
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

export const invoiceTemplate = (invoice: InvoiceWithRelations) => {
  const business = invoice.businessSnapshot as {
    currency?: string;
    businessName?: string | null;
    businessEmail?: string | null;
    businessPhone?: string | null;
    businessAddress?: string | null;
    invoicePrefix?: string;
  };

  const client = invoice.clientSnapshot as {
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    country?: string | null;
  };

  const currency = business.currency || "NGN";
  const prefix = business.invoicePrefix || "INV-";

  const formatMoney = (value: unknown) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format(Number(value));
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(date));
  };

  const display = (value: unknown) => {
    if (value === null || value === undefined || value === "") {
      return "";
    }

    return String(value);
  };

  const paymentStatus = (status: string) => {
    switch (status) {
      case "PAID":
        return "Paid";

      case "PENDING":
        return "Pending";

      case "ON_HOLD":
        return "On hold";

      default:
        return status;
    }
  };

  const paymentStatusClass = (status: string) => {
    switch (status) {
      case "PAID":
        return "status status-paid";

      case "PENDING":
        return "status status-pending";

      case "ON_HOLD":
        return "status status-hold";

      default:
        return "status";
    }
  };

  const businessDetails = [
    business.businessName,
    business.businessAddress,
    business.businessEmail,
    business.businessPhone,
  ].filter(Boolean);

  const clientDetails = [
    client.name,
    client.address,
    [client.city, client.country].filter(Boolean).join(", "),
    client.email,
    client.phone,
  ].filter(Boolean);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />
    <script src="https://cdn.tailwindcss.com"></script>
  <title>${display(invoice.title)} - ${prefix}${invoice.number}</title>

  <style>
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 0;
      font-family: Arial, Helvetica, sans-serif;
      color: #171717;
      background: #ffffff;
      font-size: 12px;
      line-height: 1.5;
    }

    .invoice {
      width: 100%;
      max-width: 794px;
      margin: 0 auto;
      padding: 48px 52px;
    }

    /* HEADER */

    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 28px;
      border-bottom: 1px solid #e5e5e5;
    }

    .business-name {
      font-size: 22px;
      font-weight: 700;
      margin-bottom: 4px;
    }

    .business-detail {
      color: #737373;
      font-size: 10px;
      line-height: 1.6;
    }

    .invoice-heading {
      text-align: right;
    }

    .invoice-heading h1 {
      margin: 0;
      font-size: 30px;
      letter-spacing: -0.5px;
      font-weight: 700;
    }

    .invoice-number {
      margin-top: 5px;
      color: #737373;
      font-size: 11px;
    }

    /* META */

    .meta {
      display: flex;
      justify-content: space-between;
      margin-top: 30px;
      margin-bottom: 35px;
    }

    .meta-block {
      min-width: 150px;
    }

    .meta-label {
      text-transform: uppercase;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.7px;
      color: #737373;
      margin-bottom: 7px;
    }

    .meta-value {
      font-size: 11px;
      font-weight: 600;
    }

    /* BILLING */

    .billing {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 50px;
      margin-bottom: 38px;
    }

    .section-label {
      text-transform: uppercase;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.8px;
      color: #737373;
      margin-bottom: 8px;
    }

    .billing-name {
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 5px;
    }

    .billing-detail {
      color: #666;
      font-size: 10px;
      line-height: 1.7;
    }

    /* ITEMS */

    table {
      width: 100%;
      border-collapse: collapse;
    }

    .items-table {
      margin-bottom: 24px;
    }

    .items-table thead {
      border-top: 1px solid #171717;
      border-bottom: 1px solid #d4d4d4;
    }

    .items-table th {
      padding: 10px 6px;
      text-align: left;
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      color: #737373;
      font-weight: 700;
    }

    .items-table th:nth-child(2),
    .items-table th:nth-child(3),
    .items-table th:nth-child(4) {
      text-align: right;
    }

    .items-table td {
      padding: 13px 6px;
      border-bottom: 1px solid #eeeeee;
      font-size: 10px;
    }

    .items-table td:nth-child(2),
    .items-table td:nth-child(3),
    .items-table td:nth-child(4) {
      text-align: right;
    }

    .item-description {
      font-weight: 600;
    }

    /* TOTALS */

    .totals {
      width: 270px;
      margin-left: auto;
      margin-bottom: 35px;
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 5px 0;
      font-size: 10px;
    }

    .total-label {
      color: #737373;
    }

    .total-final {
      display: flex;
      justify-content: space-between;
      margin-top: 8px;
      padding-top: 12px;
      border-top: 1px solid #171717;
      font-size: 14px;
      font-weight: 700;
    }

    /* PAYMENT SCHEDULE */

    .payment-section {
      margin-top: 25px;
      margin-bottom: 35px;
    }

    .payment-section-title {
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 12px;
    }

    .payment-table {
      border: 1px solid #e5e5e5;
    }

    .payment-table th {
      background: #f7f7f7;
      padding: 9px;
      text-align: left;
      font-size: 8px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #737373;
    }

    .payment-table td {
      padding: 10px 9px;
      border-top: 1px solid #eeeeee;
      font-size: 9px;
    }

    .payment-table th:last-child,
    .payment-table td:last-child {
      text-align: right;
    }

    .status {
      display: inline-block;
      padding: 3px 7px;
      border-radius: 20px;
      font-size: 8px;
      font-weight: 600;
    }

    .status-paid {
      background: #dcfce7;
      color: #166534;
    }

    .status-pending {
      background: #fef3c7;
      color: #92400e;
    }

    .status-hold {
      background: #f3f4f6;
      color: #525252;
    }

    /* PAYMENTS */

    .payments-section {
      margin-top: 25px;
      margin-bottom: 35px;
    }

    .payment-history {
      border: 1px solid #e5e5e5;
    }

    .payment-history-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 12px;
      border-bottom: 1px solid #eeeeee;
    }

    .payment-history-row:last-child {
      border-bottom: none;
    }

    .payment-reference {
      color: #737373;
      font-size: 8px;
    }

    /* NOTES */

    .notes-section {
      margin-top: 25px;
      padding-top: 20px;
      border-top: 1px solid #e5e5e5;
    }

    .notes {
      color: #666;
      font-size: 9px;
      white-space: pre-line;
      line-height: 1.7;
    }

    /* FOOTER */

    .footer {
      margin-top: 45px;
      padding-top: 18px;
      border-top: 1px solid #e5e5e5;
      text-align: center;
      color: #999;
      font-size: 9px;
    }

    .empty {
      color: #aaa;
    }

    @media print {
      body {
        background: white;
      }

      .invoice {
        padding: 40px;
      }
    }
  </style>
</head>

<body>

  <main class="invoice">

    <!-- HEADER -->

    <header class="header">

      <div>
        ${
          business.businessName
            ? `<div class="business-name">
                ${display(business.businessName)}
              </div>`
            : ""
        }

        ${
          businessDetails.length
            ? businessDetails
                .slice(1)
                .map(
                  (detail) => `
                    <div class="business-detail">
                      ${display(detail)}
                    </div>
                  `,
                )
                .join("")
            : `<div class="business-detail empty">
                Business details not configured
              </div>`
        }
      </div>

      <div class="invoice-heading">
        <h1>INVOICE</h1>

        <div class="invoice-number">
          ${prefix}${invoice.number}
        </div>
      </div>

    </header>


    <!-- INVOICE META -->

    <section class="meta">

      <div class="meta-block">
        <div class="meta-label">
          Invoice date
        </div>

        <div class="meta-value">
          ${formatDate(invoice.issueDate)}
        </div>
      </div>


      <div class="meta-block">
        <div class="meta-label">
          Due date
        </div>

        <div class="meta-value">
          ${formatDate(invoice.dueDate)}
        </div>
      </div>


      <div class="meta-block">
        <div class="meta-label">
          Status
        </div>

        <div class="meta-value">
          ${invoice.status}
        </div>
      </div>

    </section>


    <!-- BILLING -->

    <section class="billing">

      <div>
        <div class="section-label">
          Billed from
        </div>

        ${
          business.businessName
            ? `<div class="billing-name">
                ${display(business.businessName)}
              </div>`
            : ""
        }

        <div class="billing-detail">
          ${
            business.businessAddress
              ? `${display(business.businessAddress)}<br>`
              : ""
          }

          ${
            business.businessEmail
              ? `${display(business.businessEmail)}<br>`
              : ""
          }

          ${business.businessPhone ? display(business.businessPhone) : ""}
        </div>
      </div>


      <div>
        <div class="section-label">
          Billed to
        </div>

        ${
          client.name
            ? `<div class="billing-name">
                ${display(client.name)}
              </div>`
            : ""
        }

        <div class="billing-detail">
          ${client.address ? `${display(client.address)}<br>` : ""}

          ${
            client.city || client.country
              ? `${display(
                  [client.city, client.country].filter(Boolean).join(", "),
                )}<br>`
              : ""
          }

          ${client.email ? `${display(client.email)}<br>` : ""}

          ${client.phone ? display(client.phone) : ""}
        </div>
      </div>

    </section>


    <!-- TITLE -->

    ${
      invoice.title
        ? `
          <div style="
            margin-bottom: 15px;
            font-size: 16px;
            font-weight: 700;
          ">
            ${display(invoice.title)}
          </div>
        `
        : ""
    }


    <!-- ITEMS -->

    <table class="items-table">

      <thead>
        <tr>
          <th style="width: 48%">
            Description
          </th>

          <th style="width: 12%">
            Qty
          </th>

          <th style="width: 20%">
            Unit price
          </th>

          <th style="width: 20%">
            Amount
          </th>
        </tr>
      </thead>

      <tbody>

        ${invoice.items
          .map(
            (item) => `
              <tr>

                <td class="item-description">
                  ${display(item.description)}
                </td>

                <td>
                  ${display(item.quantity)}
                </td>

                <td>
                  ${formatMoney(item.unitPrice)}
                </td>

                <td>
                  ${formatMoney(item.amount)}
                </td>

              </tr>
            `,
          )
          .join("")}

      </tbody>

    </table>


    <!-- TOTALS -->

    <section class="totals">

      <div class="total-row">
        <span class="total-label">
          Subtotal
        </span>

        <span>
          ${formatMoney(invoice.subtotal)}
        </span>
      </div>


      ${
        Number(invoice.taxRate) > 0
          ? `
            <div class="total-row">
              <span class="total-label">
                Tax (${display(invoice.taxRate)}%)
              </span>

              <span>
                ${formatMoney(invoice.taxTotal)}
              </span>
            </div>
          `
          : ""
      }


      ${
        Number(invoice.discount) > 0
          ? `
            <div class="total-row">
              <span class="total-label">
                Discount
              </span>

              <span>
                -${formatMoney(invoice.discount)}
              </span>
            </div>
          `
          : ""
      }


      <div class="total-final">

        <span>
          Total due
        </span>

        <span>
          ${formatMoney(invoice.total)}
        </span>

      </div>

    </section>


    <!-- PAYMENT SCHEDULE -->

    ${
      invoice.splitPayment && invoice.paymentSchedule.length
        ? `
          <section class="payment-section">

            <div class="payment-section-title">
              Payment schedule
            </div>

            <table class="payment-table">

              <thead>
                <tr>
                  <th>#</th>
                  <th>Description</th>
                  <th>Due date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                ${invoice.paymentSchedule
                  .sort((a, b) => a.order - b.order)
                  .map(
                    (schedule) => `
                      <tr>

                        <td>
                          ${schedule.order}
                        </td>

                        <td>
                          ${display(schedule.description)}
                        </td>

                        <td>
                          ${formatDate(schedule.dueDate)}
                        </td>

                        <td>
                          ${formatMoney(schedule.amount)}
                        </td>

                        <td>
                          <span class="${paymentStatusClass(schedule.status)}">
                            ${paymentStatus(schedule.status)}
                          </span>
                        </td>

                      </tr>
                    `,
                  )
                  .join("")}

              </tbody>

            </table>

          </section>
        `
        : ""
    }


    <!-- PAYMENT HISTORY -->

    ${
      invoice.payments.length
        ? `
          <section class="payments-section">

            <div class="payment-section-title">
              Payment history
            </div>

            <div class="payment-history">

              ${invoice.payments
                .map(
                  (payment) => `
                    <div class="payment-history-row">

                      <div>

                        <strong>
                          ${
                            payment.channel
                              ? display(payment.channel)
                              : "Payment"
                          }
                        </strong>

                        <div class="payment-reference">
                          ${display(payment.reference)}
                        </div>

                      </div>

                      <div>
                        <strong>
                          ${formatMoney(payment.amount)}
                        </strong>

                        <div class="${paymentStatusClass(payment.status)}">
                          ${paymentStatus(payment.status)}
                        </div>
                      </div>

                    </div>
                  `,
                )
                .join("")}

            </div>

          </section>
        `
        : ""
    }


    <!-- NOTES -->

    ${
      invoice.notes
        ? `
          <section class="notes-section">

            <div class="section-label">
              Notes & terms
            </div>

            <div class="notes">
              ${display(invoice.notes)}
            </div>

          </section>
        `
        : ""
    }


    <!-- FOOTER -->

    <footer class="footer">
      Thank you for choosing ${business.businessName || "Settled"}.
    </footer>

  </main>

</body>
</html>
`;
};
