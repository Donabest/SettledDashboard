import type { resetPassswordType } from "../../lib/type.ts";

export const forgetPasswordTemplate = (reset: resetPassswordType) => `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Password Reset - Settled</title>
  </head>

  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #f5f6f8;
      font-family: Arial, Helvetica, sans-serif;
      color: #17181c;
    "
  >
    <!-- Outer wrapper -->
    <table
      role="presentation"
      width="100%"
      cellspacing="0"
      cellpadding="0"
      border="0"
      style="
        width: 100%;
        background-color: #f5f6f8;
        margin: 0;
        padding: 0;
        font-family: Georgia, &quot;Times New Roman&quot;, Times, serif;
      "
    >
      <tr>
        <td align="center" style="padding: 40px 16px">
          <!-- Email container -->
          <table
            role="presentation"
            width="100%"
            cellspacing="0"
            cellpadding="0"
            border="0"
            style="
              max-width: 600px;
              width: 100%;
              background-color: #ffffff;
              border: 1px solid #e5e7eb;
              border-radius: 12px;
              overflow: hidden;
            "
          >
            <!-- Header -->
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
                <h1
                  style="
                    margin: 0 0 20px 0;
                    font-size: 26px;
                    line-height: 1.3;
                    font-weight: 700;
                    color: #17181c;
                  "
                >
                  Reset your password
                </h1>

                <p
                  style="
                    margin: 0 0 18px 0;
                    font-size: 15px;
                    line-height: 1.7;
                    color: #555b66;
                  "
                >
                  Hey <strong style="color: #17181c">${reset.name}</strong> looks like
                  your password pulled a disappearing act. Don't worry, we've
                  got you
                </p>

                <p
                  style="
                    margin: 0 0 25px 0;

                    font-size: 15px;
                    line-height: 1.7;
                    color: #555b66;
                  "
                >
                  We received a request to reset the password for your Settled
                  account. Click the button below to create a new password and
                  get back to your account.
                </p>

                <img
                  src="https://logo-287238357808-eu-north-1-an.s3.eu-north-1.amazonaws.com/email-asset/Password+GIF.gif"
                  alt="forgetPasswordHumor"
                  style="width: 300px; margin: auto; display: block"
                />

                <!-- Button -->
                <table
                  role="presentation"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="margin: 30px 0"
                >
                  <tr>
                    <td
                      align="center"
                      style="border-radius: 8px; background-color: #17181c"
                    >
                      <a
                        href="${reset.resetURL}"
                        target="_blank"
                        style="
                          display: inline-block;
                          padding: 13px 24px;
                          font-size: 14px;
                          font-weight: 600;
                          color: #ffffff;
                          text-decoration: none;
                          border-radius: 8px;
                          background-color: #17181c;
                        "
                      >
                        Reset Password
                      </a>
                    </td>
                  </tr>
                </table>

                <!-- Expiration notice -->
                <table
                  role="presentation"
                  width="100%"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="
                    background-color: #f8f9fa;
                    border: 1px solid #e8e9ec;
                    border-radius: 8px;
                    margin: 0 0 24px 0;
                  "
                >
                  <tr>
                    <td style="padding: 14px 16px">
                      <p
                        style="
                          margin: 0;
                          font-size: 13px;
                          line-height: 1.6;
                          color: #666b75;
                        "
                      >
                        For your security, this password reset link will expire
                        after
                        <strong style="color: #17181c">${reset.expiresIn}</strong>.
                      </p>
                    </td>
                  </tr>
                </table>

                <p
                  style="
                    margin: 0 0 18px 0;
                    font-size: 14px;
                    line-height: 1.7;
                    color: #666b75;
                  "
                >
                  If you didn't request a password reset, you can safely ignore
                  this email. Your password will remain unchanged.
                </p>

                <p
                  style="
                    margin: 28px 0 0 0;
                    font-size: 14px;
                    line-height: 1.7;
                    color: #555b66;
                  "
                >
                  Thanks,<br />
                  <strong style="color: #17181c">The Settled Team</strong>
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
                "
              >
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-size: 12px;
                    line-height: 1.5;
                    color: #8a8f98;
                    text-align: center;
                  "
                >
                  This email was sent because a password reset was requested for
                  your Settled account.
                </p>

                <p
                  style="
                    margin: 0;
                    font-size: 12px;
                    line-height: 1.5;
                    color: #a0a4ab;
                    text-align: center;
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
