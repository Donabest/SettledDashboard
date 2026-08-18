import nodemailer from "nodemailer";

type optionsType = {
  email: string;
  subject: string;
  message: string;
};
export async function sendEmail(options: optionsType) {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOption = {
    from: "Don <text@example.com>",
    to: options.email,
    subject: options.subject,
    text: options.message,
  };

  await transporter.sendMail(mailOption);
}
