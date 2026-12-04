import { prisma } from "../lib/client.ts";
import AppError from "../utils/appError.ts";
import { nanoid } from "nanoid";
import { paystackInitialize } from "../utils/paystackInitialize.ts";
import { activityLog } from "./activityLog.ts";
import type { BusinessSnapshot } from "../lib/type.ts";

export const initializeTransaction = async (
  invoiceId: string,
  scheduleId?: string,
) => {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    select: {
      id: true,
      slug: true,
      invRef: true,
      total: true,
      status: true,
      payments: {
        where: { status: "SUCCESS" },
        select: { amount: true },
      },
      businessSnapshot: true,
      splitPayment: true,
      client: {
        select: {
          email: true,
        },
      },
      user: {
        select: {
          id: true,
          userSettings: {
            select: {
              paystackSubaccountCode: true,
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

  const bussiness = invoice.businessSnapshot as BusinessSnapshot;

  if (bussiness.currency !== "NGN") {
    throw new AppError(
      "Online payment is currently available for NGN invoices only. Please use the manual payment instructions.",
      400,
    );
  }

  const safeInvoiceRef = (invoice.invRef || invoice.slug).replace(
    /[^a-zA-Z0-9-]/g,
    "-",
  );
  const reference = `SETTLED-${safeInvoiceRef}-${nanoid(15)}`;
  const currency = bussiness.currency;
  const email = invoice.client.email;
  const subaccountCode = invoice.user.userSettings?.paystackSubaccountCode;
  if (!subaccountCode) {
    throw new AppError(
      "The business has not connected a Paystack settlement account yet.",
      400,
    );
  }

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

    const data = await paystackInitialize(
      email,
      amount,
      currency,
      reference,
      subaccountCode,
    );

    await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          userId: invoice.user.id,
          invoiceId: invoice.id,
          paymentScheduleId: schedule.id,
          reference: data.data.reference,
          amount: schedule.amount,
          status: "PENDING",
        },
      });
      await activityLog(
        {
          userId: invoice.user.id,
          type: "PAYMENT_INITIALIZED",
          description: `Initialized payment for invoice ${bussiness.invoicePrefix}${bussiness.invoiceNumber}`,
          metadata: {
            invoiceId: invoice.id,
            invoiceSlug: invoice.slug,
            paymentId: payment.id,
            paymentScheduleId: schedule.id,
            amount: payment.amount,
          },
        },
        tx,
      );
    });

    return data;
  }

  const paidAmount = invoice.payments.reduce(
    (total, payment) => total.add(payment.amount),
    invoice.total.sub(invoice.total),
  );
  const outstandingBalance = invoice.total.sub(paidAmount);
  if (outstandingBalance.lte(0)) {
    throw new AppError("Invoice has no outstanding balance", 400);
  }

  const amount = outstandingBalance.mul(100).toNumber();
  const data = await paystackInitialize(
    email,
    amount,
    currency,
    reference,
    subaccountCode,
  );

  await prisma.$transaction(async (tx) => {
    const newPayment = await tx.payment.create({
      data: {
        userId: invoice.user.id,
        invoiceId: invoice.id,
        reference: data.data.reference,
        amount: outstandingBalance,
        status: "PENDING",
      },
    });

    await activityLog(
      {
        userId: invoice.user.id,
        type: "PAYMENT_INITIALIZED",
        description: `Initialized payment for invoice ${invoice.invRef || invoice.slug}`,
        metadata: {
          invoiceId: invoice.id,
          invoiceSlug: invoice.slug,
          paymentId: newPayment.id,
          amount: newPayment.amount,
        },
      },
      tx,
    );

    return newPayment;
  });

  return data;
};
