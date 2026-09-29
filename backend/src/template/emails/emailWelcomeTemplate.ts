export const emailWelcomeTemplate = (name: string) => `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Settled</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background: #f5f5f5;
        color: #171717;
        font-family: Arial, Helvetica, sans-serif;
      }
      .wrapper {
        width: 100%;
        padding: 40px 16px;
        box-sizing: border-box;
      }
      .container {
        max-width: 560px;
        margin: 0 auto;
        background: #ffffff;
        border: 1px solid #e5e5e5;
        border-radius: 12px;
        overflow: hidden;
      }
      .header {
        padding: 28px 32px;
        border-bottom: 1px solid #eeeeee;
      }
      .logo {
        font-size: 22px;
        font-weight: 700;
        color: #171717;
        text-decoration: none;
      }
      .welcome-svg {
        display: block;
        width: 200px;
        margin: 0 auto 24px;
      }
      .content {
        padding: 40px 32px;
        text-align: center;
      }
      .content h1 {
        margin: 0 0 16px;
        font-size: 30px;
        line-height: 1.3;
        color: #171717;
      }
      .content p {
        margin: 0 0 16px;
        font-size: 15px;
        line-height: 1.7;
        color: #555555;
      }
      .support {
        margin-top: 36px;
        padding-top: 28px;
        border-top: 1px solid #eeeeee;
      }
      .support h2 {
        margin: 0 0 12px;
        font-size: 20px;
        color: #171717;
      }
      .support p {
        color: #555555;
        margin: 0;
      }
      .button-wrapper {
        margin: 28px 0;
      }
      .button {
        display: inline-block;
        padding: 10px 20px;
        background: #00c853;
        color: #ffffff !important;
        text-decoration: none;
        font-size: 14px;
        font-weight: 600;
        border-radius: 6px;
      }
      .support-icon {
        margin-top: 18px;
      }
      .support-icon a {
        display: inline-block;
        margin: 0 4px;
      }
      .support-icon img {
        width: 22px;
        height: 22px;
        display: block;
      }
      .footer {
        padding: 24px 32px;
        border-top: 1px solid #eeeeee;
        text-align: center;
      }
      .footer p {
        margin: 0;
        font-size: 12px;
        line-height: 1.6;
        color: #999999;
      }
      @media (max-width: 600px) {
        .wrapper {
          padding: 20px 10px;
        }
        .header,
        .content,
        .footer {
          padding-left: 22px;
          padding-right: 22px;
        }
        .content h1 {
          font-size: 23px;
        }
      }
    </style>
  </head>
  <body>
    <div class="wrapper">
      <div class="container">
        <!-- Header -->
        <div class="header">
          <a href="" class="logo">
            Sett<span style="color: #00c853">✓</span>ed
          </a>
        </div>
        <!-- Main Content -->
        <div class="content">
            <img src="https://logo-287238357808-eu-north-1-an.s3.eu-north-1.amazonaws.com/email-asset/undraw_welcome-cats_tw36.svg" alt="Welcome to Settled" class="welcome-svg"/>
        <h1>Welcome to Settled, ${name}</h1>
        <p>
          Your account has been successfully created.
          You're ready to start creating invoices and keeping your
          business payments organized.
        </p>

        <div class="button-wrapper">
          <a href="http://localhost:3000" class="button">
            Go to dashboard
          </a>
        </div>
          <!-- Support -->
          <div class="support">
            <h2>Need help?</h2>
            <p>
              If you have any questions about your account, invoices, or
              payments, we're here to help.
            </p>
            <div class="button-wrapper">
              <a href="/" class="button"> Contact Us </a>
            </div>
            <div class="support-icon">
              <a href="/">
                <img
                  src="https://logo-287238357808-eu-north-1-an.s3.eu-north-1.amazonaws.com/email-asset/instagram-2-1-logo-svgrepo-com.svg"
                  alt="Instagram"
                />
              </a>
              <a href="">
                <img
                  src="https://logo-287238357808-eu-north-1-an.s3.eu-north-1.amazonaws.com/email-asset/icons8-x-50.png"
                  alt="X"
                />
              </a>
            </div>
          </div>
        </div>
        <!-- Footer -->
        <div class="footer">
          <p>© ${new Date().getFullYear()} Settled. All rights reserved.</p>
          <p style="margin-top: 6px">Simple invoicing for modern businesses.</p>
        </div>
      </div>
    </div>
  </body>
</html>

`;
