import type { paymentEmailType } from "../../lib/type.ts";

export const paymentTemplate = (invoice: paymentEmailType) => `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light" />
    <title>Payment received | Settled</title>
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background: #f3f5f4;
      font-family: Inter, Arial, Helvetica, sans-serif;
      color: #17211c;
      -webkit-font-smoothing: antialiased;
    "
  >
    <table
      role="presentation"
      width="100%"
      cellspacing="0"
      cellpadding="0"
      border="0"
      style="width: 100%; background: #f3f5f4"
    >
      <tr>
        <td align="center" style="padding: 48px 16px">
          <table
            role="presentation"
            width="100%"
            cellspacing="0"
            cellpadding="0"
            border="0"
            style="
              width: 100%;
              max-width: 600px;
              background: #ffffff;
              border: 1px solid #e6ebe7;
              border-radius: 16px;
              overflow: hidden;
            "
          >
            <tr>
              <td style="padding: 24px 36px; border-bottom: 1px solid #edf0ee">
                <span
                  style="
                    font-size: 21px;
                    line-height: 1;
                    font-weight: 750;
                    letter-spacing: -0.7px;
                    color: #17211c;
                  "
                  >Sett<span style="color: #16a36a">✓</span>ed</span
                >
              </td>
            </tr>
            <tr>
              <td style="padding: 40px 36px 36px">
                <table
                  role="presentation"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="margin-bottom: 20px"
                >
                  <tr>
                    <td
                      style="
                        padding: 7px 11px;
                        border-radius: 2px;
                        background: #eaf7f0;
                        color: #168454;
                        font-size: 12px;
                        line-height: 1.2;
                        font-weight: 700;
                        letter-spacing: 0.3px;
                      "
                    >
                      PAYMENT CONFIRMED
                    </td>
                  </tr>
                </table>
                <h1
                  style="
                    margin: 0 0 12px;
                    font-size: 30px;
                    line-height: 1.2;
                    font-weight: 700;
                    letter-spacing: -1px;
                    color: #17211c;
                  "
                >
                  Payment received
                </h1>
                <p
                  style="
                    margin: 0 0 12px;
                    font-size: 15px;
                    line-height: 1.7;
                    color: #5c6961;
                  "
                >
                  Hi <strong style="color: #17211c">${invoice.name}</strong>,
                </p>
                <p
                  style="
                    margin: 0 0 28px;
                    font-size: 15px;
                    line-height: 1.7;
                    color: #5c6961;
                  "
                >
                  Invoice
                  <strong style="color: #17211c"
                    >${invoice.invoicePrefix}${invoice.invoiceNumber}</strong
                  >
                  has been paid by
                  <strong style="color: #17211c">${invoice.clientName}</strong>.
                </p>

                <table
                  role="presentation"
                  width="100%"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="
                    width: 100%;
                    margin-bottom: 26px;
                    background: #f6faf7;
                    border: 1px solid #e2eee6;
                    border-radius: 12px;
                  "
                >
                  <tr>
                    <td align="center" style="padding: 24px 20px 26px">
                      <p
                        style="
                          margin: 0 0 8px;
                          font-size: 11px;
                          line-height: 1.4;
                          font-weight: 700;
                          letter-spacing: 1.1px;
                          text-transform: uppercase;
                          color: #718078;
                        "
                      >
                        Amount paid
                      </p>
                      <p
                        style="
                          margin: 0;
                          font-size: 34px;
                          line-height: 1.2;
                          font-weight: 750;
                          letter-spacing: -1px;
                          color: #17211c;
                        "
                      >
                        ${invoice.currency} ${invoice.total}
                      </p>
                    </td>
                  </tr>
                </table>

                <table
                  role="presentation"
                  width="100%"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="
                    width: 100%;
                    margin-bottom: 26px;
                    border-collapse: collapse;
                  "
                >
                  <tr>
                    <td
                      style="
                        padding: 13px 0;
                        border-bottom: 1px solid #edf0ee;
                        font-size: 14px;
                        color: #748078;
                      "
                    >
                      Invoice
                    </td>
                    <td
                      align="right"
                      style="
                        padding: 13px 0;
                        border-bottom: 1px solid #edf0ee;
                        font-size: 14px;
                        font-weight: 600;
                        color: #17211c;
                      "
                    >
                      ${invoice.invoicePrefix}${invoice.invoiceNumber}
                    </td>
                  </tr>
                  <tr>
                    <td
                      style="
                        padding: 13px 0;
                        border-bottom: 1px solid #edf0ee;
                        font-size: 14px;
                        color: #748078;
                      "
                    >
                      Client
                    </td>
                    <td
                      align="right"
                      style="
                        padding: 13px 0;
                        border-bottom: 1px solid #edf0ee;
                        font-size: 14px;
                        font-weight: 600;
                        color: #17211c;
                      "
                    >
                      ${invoice.clientName}
                    </td>
                  </tr>
                  <tr>
                    <td
                      style="padding: 13px 0; font-size: 14px; color: #748078"
                    >
                      Paid
                    </td>
                    <td
                      align="right"
                      style="
                        padding: 13px 0;
                        font-size: 14px;
                        font-weight: 600;
                        color: #17211c;
                      "
                    >
                      ${invoice.paidAt}
                    </td>
                  </tr>
                </table>

                <p
                  style="
                    margin: 0 0 24px;
                    padding: 14px 16px;
                    border-left: 3px solid #21a66b;
                    border-radius: 4px;
                    background: #f6faf7;
                    font-size: 13px;
                    line-height: 1.6;
                    color: #5c6961;
                  "
                >
                  Your payment is confirmed. This invoice is now marked as
                  <strong style="color: #17211c">Paid</strong> in Settled.
                </p>
                <table
                  role="presentation"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="margin: 0 0 28px"
                >
                  <tr>
                    <td
                      align="center"
                      style="border-radius: 8px; background: #17211c"
                    >
                      <a
                        href="${invoice.invoiceUrl}"
                        target="_blank"
                        style="
                          display: inline-block;
                          padding: 14px 22px;
                          border: 1px solid #17211c;
                          border-radius: 8px;
                          background: #17211c;
                          color: #ffffff;
                          font-size: 14px;
                          line-height: 1;
                          font-weight: 600;
                          text-decoration: none;
                        "
                        >View invoice&nbsp; →</a
                      >
                    </td>
                  </tr>
                </table>
                <p
                  style="
                    margin: 0;
                    font-size: 14px;
                    line-height: 1.7;
                    color: #5c6961;
                  "
                >
                  Nice one. One less invoice to chase.<br /><br />Thanks for
                  using
                  <strong style="color: #17211c">Settled</strong>.<br />The
                  Settled Team
                </p>
              </td>
            </tr>
            <tr>
              <td
                style="
                  padding: 22px 30px;
                  background: #fafbfa;
                  border-top: 1px solid #edf0ee;
                  text-align: center;
                "
              >
                <p
                  style="
                    margin: 0 0 7px;
                    font-size: 12px;
                    line-height: 1.6;
                    color: #78837c;
                  "
                >
                  This email was sent because a payment was successfully made
                  for one of your invoices.
                </p>
                <p
                  style="
                    margin: 0;
                    font-size: 12px;
                    line-height: 1.5;
                    color: #9aa39d;
                  "
                >
                  © ${new Date().getFullYear()} Settled. All rights reserved.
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
