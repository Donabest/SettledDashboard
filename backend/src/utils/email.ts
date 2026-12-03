import { Resend, type EmailApiAttachment } from "resend";
import { emailWelcomeTemplate } from "../template/emails/emailWelcomeTemplate.ts";
import AppError from "./appError.ts";
import { sendInvoiceEmailTemplate } from "../template/emails/emailInvoiceTemplate.ts";
import type {
  invoiceEmailType,
  invoiceReminderType,
  paymentEmailType,
  resetPassswordType,
} from "../lib/type.ts";
import { forgetPasswordTemplate } from "../template/emails/forgetPasswordEmailTemplate.ts";
import { paymentTemplate } from "../template/emails/paymentEmailTemplate.ts";
import { reminderTemplate } from "../template/emails/reminderEmailTemplate.ts";
import { getFrontendUrl } from "./frontendUrl.ts";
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

  private async sendEmail(html: string, attachments?: EmailApiAttachment[]) {
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM! || "Acme <onboarding@resend.dev>",
      to: this.email,
      subject: this.subject,
      html,
      ...(attachments?.length ? { attachments } : {}),
    });

    if (error) throw new AppError(error.message, 400);
  }

  async sendWelcomeEmail() {
    await this.sendEmail(emailWelcomeTemplate(this.name, getFrontendUrl()));
  }

  async sendInvoiceEmail(invoice: invoiceEmailType, pdf: Buffer) {
    await this.sendEmail(sendInvoiceEmailTemplate(invoice), [
      {
        filename: `invoice-${invoice.invoicePrefix}${invoice.invoiceNumber}.pdf`,
        content: pdf,
        content_type: "application/pdf",
      },
    ]);
  }

  async sendResetPasswordEmail(resetPass: resetPassswordType) {
    await this.sendEmail(forgetPasswordTemplate(resetPass));
  }

  async sendPaymentEmail(inv: paymentEmailType) {
    await this.sendEmail(paymentTemplate(inv));
  }

  async sendReminderEmail(inv: invoiceReminderType, isOverdue = false) {
    await this.sendEmail(reminderTemplate(inv, isOverdue));
  }
}

export default Email;
