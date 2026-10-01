import { prisma } from "../lib/client.ts";
import { addDays, differenceInDays, startOfDay } from "date-fns";
import Email from "../utils/email.ts";
import type { Prisma } from "../../generated/prisma/client.ts";

export type invoiceReminderType = {
  clientName: string;
  businessName: string;
  invoiceNumber: string;
  invoicePrefix: string;
  total: Prisma.Decimal;
  currency: string;
  dueDate: string;
  paymentUrl: string;
};

type BusinessSnapshot = {
  businessName: string;
  invoicePrefix: string;
  invoiceNumber: string;
  curreny: string;
};

type clientSnapshot = {
  name: string;
  email: string;
};

export async function reminderService() {
  const tragetDate = addDays(new Date(), 3);
  const startOfTargetDay = startOfDay(tragetDate);
  const startOfNextDay = addDays(startOfTargetDay, 1);

  const invoices = await prisma.invoice.findMany({
    where: {
      dueDate: {
        gte: startOfTargetDay,
        lt: startOfNextDay,
      },
      status: {
        not: "PAID",
      },
    },
    include: {
      client: {
        select: {
          name: true,
          email: true,
        },
      },
      user: {
        select: {
          name: true,
        },
      },
      paymentSchedule: true,
    },
  });
  const overdueInvoices = await prisma.invoice.findMany({
    where: {
      dueDate: {
        lt: startOfDay(new Date()),
      },
      status: {
        not: "PAID",
      },
    },
    include: {
      client: {
        select: {
          name: true,
          email: true,
        },
      },
      user: {
        select: {
          name: true,
        },
      },
      paymentSchedule: true,
    },
  });

  for (const invoice of invoices) {
    if (invoice.paymentSchedule.length > 0) {
      const scheduleInvoices = await prisma.paymentSchedule.findMany({
        where: {
          invoiceId: invoice.id,
          dueDate: {
            gte: startOfTargetDay,
            lt: startOfNextDay,
          },
          status: {
            not: "PAID",
          },
        },
      });

      for (const scheduleInvoice of scheduleInvoices) {
        const business = invoice.businessSnapshot as BusinessSnapshot;
        const client = invoice.clientSnapshot as clientSnapshot;
        const inv = {
          clientName: client.name,
          invoiceNumber: business.invoiceNumber,
          invoicePrefix: business.invoicePrefix,
          total: scheduleInvoice.amount,
          dueDate: scheduleInvoice.dueDate.toLocaleString(),
          currency: business.curreny,
          businessName: business.businessName ?? invoice.user.name,
          paymentUrl: `https://settled.com/api/v1/${invoice.id}/pay?scheduleId=${scheduleInvoice.id}`,
        };

        await new Email({
          name: invoice.client.name,
          email: invoice.client.email,
          subject: "Invoice Reminder",
        }).sendReminderEmail(inv, false);

        await prisma.invoiceReminder.create({
          data: {
            type: "BEFORE_DUE",
            sentAt: new Date(),
            automatic: true,
            invoiceId: invoice.id,
            paymentScheduleId: scheduleInvoice.id,
          },
        });
      }
      continue;
    }

    const business = invoice.businessSnapshot as BusinessSnapshot;
    const client = invoice.clientSnapshot as clientSnapshot;
    const inv = {
      clientName: client.name,
      invoiceNumber: business.invoiceNumber,
      invoicePrefix: business.invoicePrefix,
      total: invoice.total,
      dueDate: invoice.dueDate.toLocaleString(),
      currency: business.curreny,
      businessName: business.businessName ?? invoice.user.name,
      paymentUrl: `https://settled.com/api/v1/${invoice.id}/pay`,
    };

    await new Email({
      name: invoice.client.name,
      email: invoice.client.email,
      subject: "Invoice Reminder",
    }).sendReminderEmail(inv, false);

    await prisma.invoiceReminder.create({
      data: {
        type: "BEFORE_DUE",
        sentAt: new Date(),
        automatic: true,
        invoiceId: invoice.id,
      },
    });
  }

  for (const overdueinvoice of overdueInvoices) {
    if (overdueinvoice.paymentSchedule.length > 0) {
      const overdueScheduleInvoices = await prisma.paymentSchedule.findMany({
        where: {
          invoiceId: overdueinvoice.id,
          dueDate: {
            lt: startOfDay(new Date()),
          },
          status: {
            not: "PAID",
          },
        },
      });
      for (const overdueScheduleinvoice of overdueScheduleInvoices) {
        const business = overdueinvoice.businessSnapshot as BusinessSnapshot;
        const client = overdueinvoice.clientSnapshot as clientSnapshot;
        const inv = {
          clientName: client.name,
          invoiceNumber: business.invoiceNumber,
          invoicePrefix: business.invoicePrefix,
          total: overdueScheduleinvoice.amount,
          dueDate: overdueScheduleinvoice.dueDate.toLocaleString(),
          currency: business.curreny ?? "NGN",
          businessName: business.businessName ?? overdueinvoice.user.name,
          paymentUrl: `https://settled.com/api/v1/${overdueinvoice.id}/pay?scheduleId=${overdueScheduleinvoice.id}`,
        };
        const lastReminder = await prisma.invoiceReminder.findFirst({
          where: {
            invoiceId: overdueinvoice.id,
            paymentScheduleId: overdueScheduleinvoice.id,
            type: "OVERDUE",
          },
          orderBy: { sentAt: "desc" },
        });

        const now = new Date();

        const shouldSend =
          !lastReminder || differenceInDays(now, lastReminder.sentAt) >= 2;

        if (!shouldSend) continue;

        await new Email({
          name: overdueinvoice.client.name,
          email: overdueinvoice.client.email,
          subject: "Overdue Invoice Reminder",
        }).sendReminderEmail(inv, true);

        await prisma.invoiceReminder.create({
          data: {
            type: "OVERDUE",
            sentAt: now,
            automatic: true,
            invoiceId: overdueinvoice.id,
            paymentScheduleId: overdueScheduleinvoice.id,
          },
        });
      }
      continue;
    }
    const business = overdueinvoice.businessSnapshot as BusinessSnapshot;
    const client = overdueinvoice.clientSnapshot as clientSnapshot;
    const inv = {
      clientName: client.name,
      invoiceNumber: business.invoiceNumber,
      invoicePrefix: business.invoicePrefix,
      total: overdueinvoice.total,
      dueDate: overdueinvoice.dueDate.toLocaleString(),
      currency: business.curreny ?? "NGN",
      businessName: business.businessName ?? overdueinvoice.user.name,
      paymentUrl: `https://settled.com/api/v1/${overdueinvoice.id}/pay`,
    };

    const lastReminder = await prisma.invoiceReminder.findFirst({
      where: { invoiceId: overdueinvoice.id, type: "OVERDUE" },
      orderBy: { sentAt: "desc" },
    });

    const now = new Date();

    const shouldSend =
      !lastReminder || differenceInDays(now, lastReminder.sentAt) >= 2;

    if (!shouldSend) continue;

    await new Email({
      name: overdueinvoice.client.name,
      email: overdueinvoice.client.email,
      subject: "Overdue Invoice Reminder",
    }).sendReminderEmail(inv, true);

    await prisma.invoiceReminder.create({
      data: {
        type: "OVERDUE",
        sentAt: now,
        automatic: true,
        invoiceId: overdueinvoice.id,
      },
    });
  }
}
