import { Resend } from "resend";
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
      html: emailWelcomeTemplate(this.name),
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

  async sendPaymentEmail(inv: paymentEmailType) {
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM! || "Acme <onboarding@resend.dev>",
      to: this.email,
      subject: this.subject,
      html: paymentTemplate(inv),
    });

    if (error) throw new AppError(error.message, 400);
  }

  async sendReminderEmail(inv: invoiceReminderType, isOverdue = false) {
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM! || "Acme <onboarding@resend.dev>",
      to: this.email,
      subject: this.subject,
      html: reminderTemplate(inv, isOverdue),
    });

    if (error) throw new AppError(error.message, 400);
  }
}

export default Email;
