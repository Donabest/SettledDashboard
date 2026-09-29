import { Resend } from "resend";
import { emailWelcomeTemplate } from "../template/emails/emailWelcomeTemplate.ts";
import AppError from "./appError.ts";
import { sendInvoiceEmailTemplate } from "../template/emails/emailInvoiceTemplate.ts";
import type { invoiceEmailType, resetPassswordType } from "../lib/type.ts";
import { forgetPasswordTemplate } from "../template/emails/forgetPasswordEmailTemplate.ts";
type optionsType = {
  name: string;
  email: string;
  subject: string;
};

const resend = new Resend(process.env.RESED_API_KEY);

class Email {
  name: string;
  email: string;
  subject: string;
  constructor(options: optionsType) {
    this.name = options.name;
    this.email = options.email;
    this.subject = options.subject;
  }

  async sendWelcomeEmail() {
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM! || "Acme <onboarding@resend.dev>",
      to: this.email,
      subject: this.subject,
      html: emailWelcomeTemplate(`
        <img src="https://logo-287238357808-eu-north-1-an.s3.eu-north-1.amazonaws.com/email-asset/undraw_welcome-cats_tw36.svg" alt="Welcome to Settled" class="welcome-svg"/>
        <h1>Welcome to Settled, ${this.name}</h1>
        <p>
          Your account has been successfully created.
          You're ready to start creating invoices and keeping your
          business payments organized.
        </p>

        <div class="button-wrapper">
          <a href="http://localhost:3000" class="button">
            Go to dashboard
          </a>
        </div>`),
    });

    if (error) throw new AppError(error.message, 400);
  }

  async sendInvoiceEmail(invoice: invoiceEmailType) {
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM! || "Acme <onboarding@resend.dev>",
      to: this.email,
      subject: this.subject,
      html: sendInvoiceEmailTemplate(invoice),
    });

    if (error) throw new AppError(error.message, 400);
  }

  async sendResetPasswordEmail(resetPass: resetPassswordType) {
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM! || "Acme <onboarding@resend.dev>",
      to: this.email,
      subject: this.subject,
      html: forgetPasswordTemplate(resetPass),
    });

    if (error) throw new AppError(error.message, 400);
  }
}

export default Email;
