import { Resend } from "resend";
import { emailTemplate } from "../template/emailTemplate.ts";
import AppError from "./appError.ts";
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
      html: emailTemplate(`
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

    if (error) return new AppError(error.message, 400);
  }
}

export default Email;
