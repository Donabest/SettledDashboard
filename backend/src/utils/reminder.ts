import { addDays, differenceInDays, startOfDay } from "date-fns";
import { prisma } from "../lib/client.ts";
import { sendInvoiceReminder } from "../helper/sendInvoiceReminder.ts";

const include = {
  client: {
    select: {
      name: true,
      email: true,
    },
  },
  user: {
    select: {
      id: true,
      name: true,
    },
  },
};

export async function remindBeforeDue() {
  const now = new Date();
  const tragetDate = addDays(now, 3);
  const startOfTargetDay = startOfDay(tragetDate);
  const startOfNextDay = addDays(startOfTargetDay, 1);
  const invoices = await prisma.invoice.findMany({
    where: {
      dueDate: {
        gte: startOfTargetDay,
        lt: startOfNextDay,
      },
      paymentSchedule: {
        none: {},
      },
      status: {
        not: "PAID",
      },
    },
    include,
  });

  const scheduleInvoices = await prisma.paymentSchedule.findMany({
    where: {
      dueDate: {
        gte: startOfTargetDay,
        lt: startOfNextDay,
      },
      status: { not: "PAID" },
      invoice: {
        status: { not: "PAID" },
      },
    },
    include: {
      invoice: {
        include,
      },
    },
  });

  for (const invoice of invoices) {
    await sendInvoiceReminder(invoice, "BEFORE_DUE");
  }

  for (const scheduleInvoice of scheduleInvoices) {
    await sendInvoiceReminder(
      scheduleInvoice.invoice,
      "BEFORE_DUE",
      false,
      scheduleInvoice,
    );
  }
}

export async function remindOverDue() {
  const now = new Date();
  const today = startOfDay(now);
  const overdueInvoices = await prisma.invoice.findMany({
    where: {
      dueDate: {
        lt: today,
      },
      paymentSchedule: { none: {} },

      status: {
        not: "PAID",
      },
    },
    include,
  });

  const overdueScheduleInvoices = await prisma.paymentSchedule.findMany({
    where: {
      dueDate: { lt: today },
      status: { not: "PAID" },
      invoice: {
        status: { not: "PAID" },
      },
    },
    include: {
      invoice: {
        include,
      },
    },
  });

  for (const overdueinvoice of overdueInvoices) {
    const lastReminder = await prisma.invoiceReminder.findFirst({
      where: { invoiceId: overdueinvoice.id, type: "OVERDUE" },
      orderBy: { sentAt: "desc" },
    });

    const shouldSend =
      !lastReminder || differenceInDays(now, lastReminder.sentAt) >= 2;

    if (!shouldSend) continue;

    await sendInvoiceReminder(overdueinvoice, "OVERDUE", true);
  }

  for (const overdueScheduleInvoice of overdueScheduleInvoices) {
    const lastReminder = await prisma.invoiceReminder.findFirst({
      where: {
        invoiceId: overdueScheduleInvoice.invoice.id,
        paymentScheduleId: overdueScheduleInvoice.id,
        type: "OVERDUE",
      },
      orderBy: { sentAt: "desc" },
    });

    const shouldSend =
      !lastReminder || differenceInDays(now, lastReminder.sentAt) >= 2;

    if (!shouldSend) continue;

    await sendInvoiceReminder(
      overdueScheduleInvoice.invoice,
      "OVERDUE",
      true,
      overdueScheduleInvoice,
    );
  }
}
