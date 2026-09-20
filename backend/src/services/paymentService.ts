import { prisma } from "../lib/client.ts";
import AppError from "../utils/appError.ts";
import { nanoid } from "nanoid";
import { paystackInitialize } from "../utils/paystackInitialize.ts";

export const initializeTransaction = async (
  invoiceId: string,
  scheduleId?: string,
) => {
  const invoice = await prisma.invoice.findUnique({
    where: {
      id: invoiceId,
    },
    select: {
      id: true,
      total: true,
      status: true,
      splitPayment: true,
      client: {
        select: {
          email: true,
        },
      },
      user: {
        select: {
          userSettings: {
            select: {
              currency: true,
            },
          },
        },
      },
    },
  });

  if (!invoice) {
    throw new AppError("Invoice not found", 404);
  }

  if (invoice.status === "PAID") {
    throw new AppError("Invoice has already been PAID", 400);
  }

  // Dont allow full payment when agree to make intallment
  if (invoice.splitPayment && !scheduleId) {
    throw new AppError("This invoice requires installment payment", 400);
  }

  // Dont allow installment when agree to full payment
  if (!invoice.splitPayment && scheduleId) {
    throw new AppError("This invoice does not use installment payments", 400);
  }

  const reference = `SETTLED-${invoice.id}-${nanoid(15)}`;
  const currency = invoice.user.userSettings?.currency ?? "NGN";
  const email = invoice.client.email;

  if (scheduleId) {
    const schedule = await prisma.paymentSchedule.findFirst({
      where: { id: scheduleId, invoiceId },
    });

    if (!schedule) {
      throw new AppError("payment schedule not found", 404);
    }

    if (schedule.status !== "PENDING") {
      throw new AppError("This payment installment is not available", 400);
    }

    const amount = schedule.amount.mul(100).toNumber();

    const data = await paystackInitialize(email, amount, currency, reference);

    await prisma.payment.create({
      data: {
        invoiceId: invoice.id,
        paymentScheduleId: schedule.id,
        reference: data.data.reference,
        amount: schedule.amount,
        status: "PENDING",
      },
    });

    return data;
  }

  const amount = invoice.total.mul(100).toNumber();
  const data = await paystackInitialize(email, amount, currency, reference);

  await prisma.payment.create({
    data: {
      invoiceId: invoice.id,
      reference: data.data.reference,
      amount: invoice.total,
      status: "PENDING",
    },
  });

  return data;
};
