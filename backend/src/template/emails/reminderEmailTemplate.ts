import type { invoiceReminderType } from "../../lib/type.ts";

export const reminderTemplate = (
  inv: invoiceReminderType,
  isOverdue = false,
) => `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>Payment reminder</title>
    <style>
      @media only screen and (max-width: 620px) {
        .email-shell {
          padding: 20px 12px !important;
        }
        .email-card {
          width: 100% !important;
        }
        .email-content {
          padding: 30px 22px !important;
        }
        .email-footer {
          padding: 20px 22px !important;
        }
        .amount {
          font-size: 27px !important;
        }
      }
    </style>
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #f3f5f4;
      font-family: Arial, Helvetica, sans-serif;
      color: #17211c;
      -webkit-text-size-adjust: 100%;
    "
  >
    <table
      role="presentation"
      width="100%"
      cellspacing="0"
      cellpadding="0"
      border="0"
      bgcolor="#f3f5f4"
      style="width: 100%; background-color: #f3f5f4"
    >
      <tr>
        <td class="email-shell" align="center" style="padding: 44px 16px">
          <table
            class="email-card"
            role="presentation"
            width="600"
            cellspacing="0"
            cellpadding="0"
            border="0"
            bgcolor="#ffffff"
            style="
              width: 100%;
              max-width: 600px;
              background-color: #ffffff;
              border: 1px solid #e5ebe7;
              border-radius: 14px;
            "
          >
            <tr>
              <td style="padding: 23px 34px; border-bottom: 1px solid #edf1ee">
                <span
                  style="
                    font-size: 20px;
                    line-height: 1;
                    font-weight: 700;
                    letter-spacing: -0.5px;
                    color: #17211c;
                  "
                  >Sett<span style="color: #18a467">✓</span>ed</span
                >
              </td>
            </tr>
            <tr>
              <td class="email-content" style="padding: 38px 38px 34px">
                <table
                  role="presentation"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="margin: 0 0 18px"
                >
                  <tr>
                    <td
                      bgcolor="${isOverdue ? "#fff0ed" : "#fff5e5"}"
                      style="
                        padding: 7px 10px;
                        border-radius: 20px;
                        background-color: ${isOverdue ? "#fff0ed" : "#fff5e5"};
                        color: ${isOverdue ? "#b42318" : "#9a6414"};
                        font-size: 11px;
                        line-height: 1.2;
                        font-weight: 700;
                        letter-spacing: 0.6px;
                      "
                    >
                      ${isOverdue ? "PAYMENT OVERDUE" : "UPCOMING PAYMENT"}
                    </td>
                  </tr>
                </table>
                <h1
                  style="
                    margin: 0 0 14px;
                    font-size: 28px;
                    line-height: 1.25;
                    font-weight: 700;
                    letter-spacing: -0.7px;
                    color: #17211c;
                  "
                >
                  A quick payment reminder
                </h1>
                <p
                  style="
                    margin: 0 0 13px;
                    font-size: 15px;
                    line-height: 1.7;
                    color: #536159;
                  "
                >
                  Hi ${inv.clientName},
                </p>
                <p
                  style="
                    margin: 0 0 25px;
                    font-size: 15px;
                    line-height: 1.7;
                    color: #536159;
                  "
                >
                  ${isOverdue
                    ? `Your invoice from <strong style="color: #17211c">${inv.businessName}</strong> is overdue. Please arrange payment as soon as possible. Here are the details:`
                    : `Your invoice from <strong style="color: #17211c">${inv.businessName}</strong> is coming due soon. Here are the details:`}
                </p>

                <table
                  role="presentation"
                  width="100%"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  bgcolor="#f7f9f7"
                  style="
                    width: 100%;
                    margin: 0 0 23px;
                    background-color: #f7f9f7;
                    border: 1px solid #e7ece8;
                    border-radius: 10px;
                  "
                >
                  <tr>
                    <td
                      style="
                        padding: 18px 20px 8px;
                        font-size: 13px;
                        line-height: 1.5;
                        color: #758078;
                      "
                    >
                      Invoice
                    </td>
                    <td
                      align="right"
                      style="
                        padding: 18px 20px 8px;
                        font-size: 13px;
                        line-height: 1.5;
                        font-weight: 600;
                        color: #17211c;
                      "
                    >
                        ${inv.invoicePrefix}${inv.invoiceNumber}
                    </td>
                  </tr>
                  <tr>
                    <td
                      style="
                        padding: 10px 20px;
                        border-top: 1px solid #e7ece8;
                        font-size: 13px;
                        line-height: 1.5;
                        color: #758078;
                      "
                    >
                      Due date
                    </td>
                    <td
                      align="right"
                      style="
                        padding: 10px 20px;
                        border-top: 1px solid #e7ece8;
                        font-size: 13px;
                        line-height: 1.5;
                        font-weight: 600;
                        color: #17211c;
                      "
                    >
                      ${inv.dueDate}
                    </td>
                  </tr>
                  <tr>
                    <td
                      style="
                        padding: 12px 20px 17px;
                        border-top: 1px solid #e7ece8;
                        font-size: 13px;
                        line-height: 1.5;
                        color: #758078;
                      "
                    >
                      Amount due
                    </td>
                    <td
                      align="right"
                      class="amount"
                      style="
                        padding: 12px 20px 17px;
                        border-top: 1px solid #e7ece8;
                        font-size: 17px;
                        line-height: 1.5;
                        font-weight: 700;
                        color: #17211c;
                      "
                    >
                      ${inv.currency} ${inv.total}
                    </td>
                  </tr>
                </table>

                <p
                  style="
                    margin: 0 0 19px;
                    font-size: 14px;
                    line-height: 1.7;
                    color: #536159;
                  "
                >
                  ${isOverdue
                    ? "Please use the payment options on your invoice to settle the balance."
                    : "You can use the payment options on your invoice to settle the balance."}
                </p>
                <table
                  role="presentation"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="margin: 0 0 23px"
                >
                  <tr>
                    <td
                      align="center"
                      bgcolor="#17211c"
                      style="border-radius: 8px; background-color: #17211c"
                    >
                      <a
                        href="${inv.paymentUrl}"
                        target="_blank"
                        style="
                          display: inline-block;
                          padding: 14px 22px;
                          border: 1px solid #17211c;
                          border-radius: 8px;
                          background-color: #17211c;
                          color: #ffffff;
                          font-size: 14px;
                          line-height: 1;
                          font-weight: 700;
                          text-decoration: none;
                        "
                        >View invoice and payment options&nbsp; →</a
                      >
                    </td>
                  </tr>
                </table>
                <p
                  style="
                    margin: 0;
                    font-size: 13px;
                    line-height: 1.7;
                    color: #758078;
                  "
                >
                  If you’ve already paid, you can disregard this reminder. Thank
                  you for taking care of it.
                </p>
              </td>
            </tr>
            <tr>
              <td
                class="email-footer"
                bgcolor="#fafbfa"
                style="
                  padding: 20px 34px;
                  background-color: #fafbfa;
                  border-top: 1px solid #edf1ee;
                "
              >
                <p
                  style="
                    margin: 0;
                    text-align: center;
                    font-size: 12px;
                    line-height: 1.6;
                    color: #78837c;
                  "
                >
                  This email was sent by Settled on behalf of
                  <strong style="color: #59665e">${inv.businessName}</strong>.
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
