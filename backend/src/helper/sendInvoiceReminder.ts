import type { JsonValue } from "@prisma/client/runtime/client";
import type { Prisma, ReminderType } from "../../generated/prisma/client.ts";
import Email from "../utils/email.ts";
import { prisma } from "../lib/client.ts";

type BusinessSnapshot = {
  businessName: string;
  invoicePrefix: string;
  invoiceNumber: string;
  currency: string;
};

type clientSnapshot = {
  name: string;
  email: string;
};

type Schedule = {
  id: string;
  dueDate: Date;
  amount: Prisma.Decimal;
};
type invoice = {
  id: string;
  user: {
    name: string;
  };
  client: {
    name: string;
    email: string;
  };
  dueDate: Date;
  total: Prisma.Decimal;
  businessSnapshot: JsonValue;
  clientSnapshot: JsonValue;
};

export async function sendInvoiceReminder(
  invoice: invoice,
  type: ReminderType,
  overdue = false,
  schedule?: Schedule,
) {
  const business = invoice.businessSnapshot as BusinessSnapshot;
  const client = invoice.clientSnapshot as clientSnapshot;

  const inv = {
    clientName: client.name,
    invoiceNumber: business.invoiceNumber,
    invoicePrefix: business.invoicePrefix,
    total: schedule ? schedule.amount : invoice.total,
    dueDate: (schedule ? schedule.dueDate : invoice.dueDate).toLocaleString(),
    currency: business.currency ?? "NGN",
    businessName: business.businessName ?? invoice.user.name,
    paymentUrl: schedule
      ? `https://settled.com/api/v1/${invoice.id}/pay?scheduleId=${schedule.id}`
      : `https://settled.com/api/v1/${invoice.id}/pay`,
  };

  await new Email({
    name: invoice.client.name,
    email: invoice.client.email,
    subject: "Invoice Reminder",
  }).sendReminderEmail(inv, overdue);

  await prisma.invoiceReminder.create({
    data: {
      type,
      sentAt: new Date(),
      automatic: true,
      invoiceId: invoice.id,
      ...(schedule && { paymentScheduleId: schedule.id }),
    },
  });
}
