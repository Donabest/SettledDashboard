import type { invoiceEmailType } from "../../lib/type.ts";

export const sendInvoiceEmailTemplate = (invoice: invoiceEmailType) => `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <title>You have received an invoice</title>
  </head>

  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #f5f5f5;
      font-family: Arial, Helvetica, sans-serif;
      color: #171717;
    "
  >
    <table
      width="100%"
      cellpadding="0"
      cellspacing="0"
      border="0"
      style="
        background-color: #f5f5f5;
        padding: 40px 16px;
        font-family: Georgia, &quot;Times New Roman&quot;, Times, serif;
      "
    >
      <tr>
        <td align="center">
          <!-- Main Container -->
          <table
            width="100%"
            cellpadding="0"
            cellspacing="0"
            border="0"
            style="
              max-width: 620px;
              background-color: #ffffff;
              border-radius: 12px;
              overflow: hidden;
            "
          >
            <tr>
              <td style="padding: 28px 32px; border-bottom: 1px solid #eeeeee">
                <!-- Logo -->
                <table
                  role="presentation"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                >
                  <tr>
                    <td
                      style="
                        width: 36px;
                        height: 36px;
                        background-color: #17181c;
                        border-radius: 8px;
                        text-align: center;
                        vertical-align: middle;
                        color: #ffffff;
                        font-size: 18px;
                        font-weight: bold;
                      "
                    >
                      S
                    </td>

                    <td
                      style="
                        padding-left: 10px;
                        font-size: 20px;
                        font-weight: 700;
                        color: #17181c;
                      "
                    >
                      Sett<span style="color: #00c853">✓</span>ed
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding: 40px 32px">
                <!-- Greeting -->
                <p style="margin: 0 0 8px; font-size: 15px; color: #737373">
                  Hello ${invoice.clientName},
                </p>

                <h1
                  style="
                    margin: 0 0 16px;
                    font-size: 28px;
                    line-height: 1.25;
                    letter-spacing: -0.7px;
                  "
                >
                  You have received an invoice
                </h1>

                <p
                  style="
                    margin: 0 0 28px;
                    font-size: 15px;
                    line-height: 1.7;
                    color: #525252;
                    font-family:
                      &quot;Segoe UI&quot;, Tahoma, Geneva, Verdana, sans-serif;
                  "
                >
                  ${invoice.businessName} has sent you an invoice through Settled. You
                  can review the invoice, check the payment details, and make
                  your payment securely online.
                </p>

                <!-- Invoice Card -->
                <table
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  border="0"
                  style="
                    border: 1px solid #e5e5e5;
                    border-radius: 10px;
                    overflow: hidden;
                    margin-bottom: 28px;
                  "
                >
                  <!-- Invoice Card Header -->
                  <tr>
                    <td
                      style="
                        padding: 18px 20px;
                        background-color: #fafafa;
                        border-bottom: 1px solid #e5e5e5;
                      "
                    >
                      <table
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                        border="0"
                      >
                        <tr>
                          <td>
                            <span style="font-size: 13px; color: #737373">
                              Invoice
                            </span>

                            <br />

                            <strong style="font-size: 16px">
                                ${invoice.invoicePrefix}-${invoice.invoiceNumber}
                            </strong>
                          </td>

                          <td align="right">
                            <span
                              style="
                                display: inline-block;
                                padding: 6px 10px;
                                border-radius: 999px;
                                background-color: #fff7ed;
                                color: #c2410c;
                                font-size: 12px;
                                font-weight: 600;
                              "
                            >
                              ${invoice.status}
                            </span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Invoice Details -->
                  <tr>
                    <td style="padding: 20px">
                      <table
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                        border="0"
                      >
                        <tr>
                          <td
                            style="
                              padding-bottom: 16px;
                              color: #737373;
                              font-size: 13px;
                            "
                          >
                            Invoice
                          </td>

                          <td
                            align="right"
                            style="
                              padding-bottom: 16px;
                              font-size: 14px;
                              font-weight: 600;
                            "
                          >
                            ${invoice.invoiceTitle}
                          </td>
                        </tr>

                        <tr>
                          <td
                            style="
                              padding-bottom: 16px;
                              color: #737373;
                              font-size: 13px;
                            "
                          >
                            Amount
                          </td>

                          <td
                            align="right"
                            style="
                              padding-bottom: 16px;
                              font-size: 14px;
                              font-weight: 600;
                            "
                          >
                            ${invoice.total}
                          </td>
                        </tr>

                        <tr>
                          <td style="color: #737373; font-size: 13px">
                            Due date
                          </td>

                          <td
                            align="right"
                            style="font-size: 14px; font-weight: 600"
                          >
                            ${invoice.dueDate}
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Total -->
                  <tr>
                    <td
                      style="padding: 18px 20px; border-top: 1px solid #e5e5e5"
                    >
                      <table
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                        border="0"
                      >
                        <tr>
                          <td style="font-size: 14px; font-weight: 600">
                            Total
                          </td>

                          <td
                            align="right"
                            style="font-size: 20px; font-weight: 700"
                          >
                            ${invoice.total}
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <!-- CTA -->
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="center">
                      <a
                        href="https://settled.example.com/invoices/website-and-design-w1tlkbc1dj"
                        style="
                          display: inline-block;
                          padding: 13px 24px;
                          background-color: #111111;
                          color: #ffffff;
                          text-decoration: none;
                          border-radius: 7px;
                          font-size: 14px;
                          font-weight: 600;
                        "
                      >
                        View Invoice
                      </a>
                    </td>
                  </tr>
                </table>

                <!-- PDF Note -->
                <p
                  style="
                    margin: 24px 0 0;
                    text-align: center;
                    font-size: 12px;
                    line-height: 1.6;
                    color: #8a8a8a;
                  "
                >
                  A PDF copy of this invoice is also attached to this email.
                </p>

                <!-- Message -->
                <table
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  border="0"
                  style="margin-top: 32px"
                >
                  <tr>
                    <td
                      style="
                        padding: 18px;
                        background-color: #fafafa;
                        border-radius: 8px;
                        font-size: 13px;
                        line-height: 1.7;
                        color: #525252;
                      "
                    >
                      <strong style="color: #171717">
                        Message from ${invoice.businessName}
                      </strong>

                      <br /><br />

                      ${invoice.note}
                    </td>
                  </tr>
                </table>

                <!-- Footer Text -->
                <p
                  style="
                    margin: 32px 0 0;
                    font-size: 12px;
                    line-height: 1.6;
                    color: #8a8a8a;
                    text-align: center;
                  "
                >
                  If you have any questions about this invoice, please contact
                  the sender directly.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="
                  padding: 24px 32px;
                  background-color: #fafafa;
                  border-top: 1px solid #eeeeee;
                  text-align: center;
                "
              >
                <p
                  style="
                    margin: 0 0 6px;
                    font-size: 13px;
                    font-weight: 600;
                    color: #404040;
                  "
                >
                  Sent with Sett<span style="color: #00c853">✓</span>ed
                </p>

                <p style="margin: 0; font-size: 11px; color: #a3a3a3">
                  Simple invoicing for modern businesses.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;
