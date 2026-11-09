import type { JsonValue } from "@prisma/client/runtime/client";
import type { Prisma, PrismaClient } from "../../generated/prisma/client.ts";
import { NotificationType } from "../../generated/prisma/enums.js";
import type { BusinessSnapshot } from "../lib/type.ts";

type dataType = {
  userId: string;
  title: string;
  message: string;
  actionUrl: string;
  type: NotificationType;
  referenceId: string;
  deduplicationKey?: string;
};

export const createNotication = async (
  { userId, title, message, actionUrl, type, referenceId }: dataType,
  tx: Prisma.TransactionClient | PrismaClient,
) => {
  return await tx.notification.create({
    data: {
      userId,
      title,
      message,
      actionUrl,
      type,
      referenceId,
    },
  });
};

export const notifyInvoiceOverdue = async (
  tx: Prisma.TransactionClient | PrismaClient,
  overdue: boolean,
  invoice: {
    id: string;
    userId: string;
    businessSnapshot: JsonValue;
  },
) => {
  // Prevent duplicate overdue notifications.
  const existingNotification = await tx.notification.findFirst({
    where: {
      userId: invoice.userId,
      type: overdue ? "INVOICE_OVERDUE" : "INVOICE_DUE_SOON",
      referenceId: invoice.id,
    },
  });

  if (existingNotification) return;

  const business = invoice.businessSnapshot as BusinessSnapshot;

  const notificationType = overdue ? "INVOICE_OVERDUE" : "INVOICE_DUE_SOON";

  const deduplicationKey = `${notificationType}:${invoice.id}`;

  await createNotication(
    {
      userId: invoice.userId,
      type: overdue ? "INVOICE_OVERDUE" : "INVOICE_DUE_SOON",
      title: overdue ? "Invoice overdue" : "Invoice due soon",
      message: overdue
        ? `Invoice ${business.invoicePrefix}${business.invoiceNumber} is now overdue.`
        : `Invoice ${business.invoicePrefix}${business.invoiceNumber} is due in 3 days.`,
      actionUrl: `/invoices/${invoice.id}`,
      referenceId: invoice.id,
      deduplicationKey: deduplicationKey,
    },
    tx,
  );
};
