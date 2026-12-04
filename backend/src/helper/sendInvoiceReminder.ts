import type { JsonValue } from "@prisma/client/runtime/client";
import {
  type Prisma,
  type ReminderType,
} from "../../generated/prisma/client.ts";
import Email from "../utils/email.ts";
import { prisma } from "../lib/client.ts";
import type { BusinessSnapshot, clientSnapshot } from "../lib/type.ts";
import { activityLog } from "../services/activityLog.ts";
import { notifyInvoiceOverdue } from "../services/notification.ts";
import { getFrontendUrl } from "../utils/frontendUrl.ts";

type Schedule = {
  id: string;
  dueDate: Date;
  amount: Prisma.Decimal;
};
type invoice = {
  id: string;
  slug: string;
  user: {
    id: string;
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
    paymentUrl: getFrontendUrl(
      `/Invoices/public/${encodeURIComponent(invoice.slug)}`,
    ),
  };

  await new Email({
    name: invoice.client.name,
    email: invoice.client.email,
    subject: "Invoice Reminder",
  }).sendReminderEmail(inv, overdue);

  await prisma.$transaction(async (tx) => {
    await tx.invoiceReminder.create({
      data: {
        type,
        sentAt: new Date(),
        automatic: true,
        invoiceId: invoice.id,
        ...(schedule && { paymentScheduleId: schedule.id }),
      },
    });

    await activityLog(
      {
        userId: invoice.user.id,
        type: "INVOICE_REMINDER_SENT",
        description: overdue
          ? `Sent an overdue payment reminder for invoice ${inv.invoicePrefix}${inv.invoiceNumber}`
          : `Sent a payment reminder for invoice ${inv.invoicePrefix}${inv.invoiceNumber}`,

        metadata: {
          invoiceId: invoice.id,
          invoiceSlug: invoice.slug,
          reminderType: overdue ? "OVERDUE" : "BEFORE_DUE",
          automatic: true,
        },
      },
      tx,
    );

    // send notification for overdue imvoice
    await notifyInvoiceOverdue(tx, overdue, {
      id: invoice.id,
      slug: invoice.slug,
      userId: invoice.user.id,
      businessSnapshot: invoice.businessSnapshot,
    });
  });
}
