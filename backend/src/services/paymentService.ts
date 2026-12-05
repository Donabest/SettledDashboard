import { prisma } from "../lib/client.ts";
import AppError from "../utils/appError.ts";
import { nanoid } from "nanoid";
import { paystackInitialize } from "../utils/paystackInitialize.ts";
import { activityLog } from "./activityLog.ts";
import type { BusinessSnapshot } from "../lib/type.ts";

type PaystackInitResponse = {
  status?: boolean;
  data?: { reference?: string; authorization_url?: string };
};

async function initializeReservedPayment({
  invoiceId,
  userId,
  invoiceSlug,
  paymentScheduleId,
  paymentAmount,
  amountInSubunits,
  email,
  currency,
  subaccountCode,
  description,
}: {
  invoiceId: string;
  userId: string;
  invoiceSlug: string;
  paymentScheduleId?: string;
  paymentAmount: { toString(): string };
  amountInSubunits: number;
  email: string;
  currency: string;
  subaccountCode: string;
  description: string;
}): Promise<PaystackInitResponse> {
  const reference = `SETTLED-${invoiceId}-${nanoid(15)}`;

  // Lock the invoice row so parallel requests cannot reserve two checkouts.
  const reservation = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "invoice" WHERE "id" = ${invoiceId} FOR UPDATE`;

    const currentInvoice = await tx.invoice.findUnique({
      where: { id: invoiceId },
      select: { status: true },
    });
    if (!currentInvoice || currentInvoice.status === "PAID") {
      throw new AppError(
        "This invoice is no longer available for payment",
        409,
      );
    }

    const existingPending = await tx.payment.findFirst({
      where: { invoiceId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
    });

    if (existingPending) {
      if (existingPending.paymentScheduleId !== (paymentScheduleId ?? null)) {
        throw new AppError(
          "Another payment attempt for this invoice is already in progress.",
          409,
        );
      }
      const savedResponse =
        existingPending.rawPayload as PaystackInitResponse | null;
      if (savedResponse?.data?.authorization_url) {
        return {
          paymentId: existingPending.id,
          reference: existingPending.reference,
          response: savedResponse,
        };
      }
      return {
        paymentId: existingPending.id,
        reference: existingPending.reference,
        response: null,
        amountInSubunits: existingPending.amount.mul(100).toNumber(),
      };
    }

    if (paymentScheduleId) {
      const schedule = await tx.paymentSchedule.findFirst({
        where: { id: paymentScheduleId, invoiceId, status: "PENDING" },
        select: { id: true },
      });
      if (!schedule) {
        throw new AppError(
          "This payment installment is no longer available",
          409,
        );
      }
    }

    const payment = await tx.payment.create({
      data: {
        userId,
        invoiceId,
        paymentScheduleId,
        reference,
        amount: paymentAmount.toString(),
        status: "PENDING",
      },
      select: { id: true, reference: true },
    });
    return {
      paymentId: payment.id,
      reference: payment.reference,
      response: null,
      amountInSubunits,
    };
  });

  if (reservation.response) return reservation.response;

  let initialized: PaystackInitResponse;
  try {
    initialized = await paystackInitialize(
      email,
      reservation.amountInSubunits ?? amountInSubunits,
      currency,
      reservation.reference,
      subaccountCode,
    );
  } catch (error) {
    // A duplicate reference or network failure is ambiguous: leave the
    // reservation pending so a retry cannot create another charge.
    const duplicateReference =
      error instanceof Error &&
      /duplicate.*reference|reference.*already/i.test(error.message);
    if (error instanceof AppError && !duplicateReference) {
      await prisma.payment.updateMany({
        where: { id: reservation.paymentId, status: "PENDING" },
        data: { status: "FAILED" },
      });
    }
    throw error;
  }

  if (
    !initialized.data?.authorization_url ||
    initialized.data.reference !== reservation.reference
  ) {
    throw new AppError("Paystack returned an invalid checkout response", 502);
  }

  await prisma.$transaction(async (tx) => {
    const updated = await tx.payment.updateMany({
      where: { id: reservation.paymentId, status: "PENDING" },
      data: { rawPayload: initialized as object },
    });
    if (updated.count > 0) {
      await activityLog(
        {
          userId,
          type: "PAYMENT_INITIALIZED",
          description,
          metadata: {
            invoiceId,
            invoiceSlug,
            paymentId: reservation.paymentId,
            ...(paymentScheduleId && { paymentScheduleId }),
            amount: paymentAmount.toString(),
          },
        },
        tx,
      );
    }
  });

  return initialized;
}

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
      client: { select: { email: true } },
      user: {
        select: {
          id: true,
          userSettings: { select: { paystackSubaccountCode: true } },
        },
      },
    },
  });

  if (!invoice) throw new AppError("Invoice not found", 404);
  if (invoice.status === "PAID") {
    throw new AppError("Invoice has already been PAID", 400);
  }
  if (invoice.splitPayment && !scheduleId) {
    throw new AppError("This invoice requires installment payment", 400);
  }
  if (!invoice.splitPayment && scheduleId) {
    throw new AppError("This invoice does not use installment payments", 400);
  }

  const business = invoice.businessSnapshot as BusinessSnapshot;
  if (business.currency !== "NGN") {
    throw new AppError(
      "Online payment is currently available for NGN invoices only. Please use the manual payment instructions.",
      400,
    );
  }

  const subaccountCode = invoice.user.userSettings?.paystackSubaccountCode;
  if (!subaccountCode) {
    throw new AppError(
      "The business has not connected a Paystack settlement account yet.",
      400,
    );
  }

  const invoiceLabel =
    invoice.invRef || `${business.invoicePrefix}${business.invoiceNumber}`;

  if (scheduleId) {
    const schedule = await prisma.paymentSchedule.findFirst({
      where: { id: scheduleId, invoiceId },
    });
    if (!schedule) throw new AppError("payment schedule not found", 404);
    if (schedule.status !== "PENDING") {
      throw new AppError("This payment installment is not available", 400);
    }

    return initializeReservedPayment({
      invoiceId: invoice.id,
      userId: invoice.user.id,
      invoiceSlug: invoice.slug,
      paymentScheduleId: schedule.id,
      paymentAmount: schedule.amount,
      amountInSubunits: schedule.amount.mul(100).toNumber(),
      email: invoice.client.email,
      currency: business.currency,
      subaccountCode,
      description: `Initialized payment for ${schedule.description} on invoice ${invoiceLabel}`,
    });
  }

  const paidAmount = invoice.payments.reduce(
    (total, payment) => total.add(payment.amount),
    invoice.total.sub(invoice.total),
  );
  const outstandingBalance = invoice.total.sub(paidAmount);
  if (outstandingBalance.lte(0)) {
    throw new AppError("Invoice has no outstanding balance", 400);
  }

  return initializeReservedPayment({
    invoiceId: invoice.id,
    userId: invoice.user.id,
    invoiceSlug: invoice.slug,
    paymentAmount: outstandingBalance,
    amountInSubunits: outstandingBalance.mul(100).toNumber(),
    email: invoice.client.email,
    currency: business.currency,
    subaccountCode,
    description: `Initialized payment for invoice ${invoiceLabel}`,
  });
};
