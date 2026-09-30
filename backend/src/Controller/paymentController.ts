import type { Request } from "express";
import { initializeTransaction } from "../services/paymentService.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import type { paramInvoice } from "../lib/type.ts";
import crypto from "node:crypto";
import AppError from "../utils/appError.ts";
import { prisma } from "../lib/client.ts";
import { paymentQuerySchema } from "../schemas/paymentzodSchema.ts";
import { sendPaymentConfirmationEmail } from "../services/sendPaymentConfirmationEmail.ts";

const selectInvoice = {
  select: {
    user: {
      select: {
        name: true,
        email: true,
      },
    },
    total: true,
    paidAt: true,
    id: true,
    businessSnapshot: true,
    clientSnapshot: true,
  },
};

export const initializePayment = catchAsync(
  async (req: Request<paramInvoice>, res) => {
    const { invoiceId } = req.params;
    const result = paymentQuerySchema.safeParse(req.query);

    if (!result.success) {
      throw new AppError(result.error.issues[0].message, 400);
    }
    const { scheduleId } = result.data;

    const initialize = await initializeTransaction(invoiceId, scheduleId);

    res.status(200).json({
      status: "success",
      data: initialize,
    });
  },
);

export const handlePaystackWebhook = catchAsync(async (req, res) => {
  const signature = req.headers["x-paystack-signature"];

  if (typeof signature !== "string") {
    throw new AppError("Missing Paystack signature", 401);
  }

  const hash = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
    .update(req.body)
    .digest("hex");

  if (signature !== hash) {
    throw new AppError("Invalid Paystack signature", 401);
  }

  const event = JSON.parse(req.body.toString());

  if (event.event === "charge.success") {
    const reference = event.data.reference;

    const payment = await prisma.payment.findUnique({
      where: {
        reference,
      },
    });

    if (!payment) {
      throw new AppError("Payment not found", 404);
    }

    if (payment.status === "SUCCESS") {
      return res.sendStatus(200);
    }

    if (event.data.amount !== payment.amount.mul(100).toNumber()) {
      throw new AppError("Payment amount mismatch", 400);
    }

    if (payment.paymentScheduleId) {
      const invoice = await prisma.$transaction(async (tx) => {
        // 1. Mark actual payment as successful
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: "SUCCESS",
            channel: event.data.channel,
            rawPayload: event,
          },
        });
        // 2. Mark this installment as paid
        await tx.paymentSchedule.update({
          where: { id: payment.paymentScheduleId! },
          data: {
            status: "PAID",
          },
        });

        // 3. Find the next installment
        const nextSchedule = await tx.paymentSchedule.findFirst({
          where: { invoiceId: payment.invoiceId, status: "ON_HOLD" },
          orderBy: { order: "asc" },
        });

        // 4. Activate it
        if (nextSchedule) {
          await tx.paymentSchedule.update({
            where: { id: nextSchedule.id },
            data: {
              status: "PENDING",
            },
          });
        }

        // 5. If there are no remaining unpaid schedules,  invoice becomes PAID.
        const remainingSchedules = await tx.paymentSchedule.count({
          where: { invoiceId: payment.invoiceId, status: { not: "PAID" } },
        });

        const updatedInvoice = await tx.invoice.update({
          where: { id: payment.invoiceId },
          data: {
            status: remainingSchedules === 0 ? "PAID" : "PARTIALLY_PAID",
            paidAt: new Date(),
          },
          ...selectInvoice,
        });
        return updatedInvoice;
      });
      sendPaymentConfirmationEmail(invoice);
    } else {
      const invoice = await prisma.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: "SUCCESS",
            channel: event.data.channel,
            rawPayload: event,
          },
        });

        const updatedInvoice = await tx.invoice.update({
          where: {
            id: payment.invoiceId,
          },
          data: {
            status: "PAID",
            paidAt: new Date(),
          },
          ...selectInvoice,
        });
        return updatedInvoice;
      });
      sendPaymentConfirmationEmail(invoice);
    }
  }

  res.sendStatus(200);
});
