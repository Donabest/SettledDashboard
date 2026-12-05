import { prisma } from "../lib/client.ts";
import { activityLog } from "../services/activityLog.ts";
import { createNotication } from "../services/notification.ts";
import { sendPaymentConfirmationEmail } from "../services/sendPaymentConfirmationEmail.ts";
import AppError from "../utils/appError.ts";
import type { BusinessSnapshot } from "../lib/type.ts";
import {
  ActivityType,
  NotificationType,
} from "../../generated/prisma/enums.ts";
import { selectInvoice } from "./userSelect.ts";

export async function processSuccessfulPayment(event: any) {
  if (event.event === "charge.success") {
    const reference = event.data.reference;

    const payment = await prisma.payment.findUnique({
      where: {
        reference,
      },
      include: {
        invoice: {
          select: {
            id: true,
            slug: true,
            userId: true,
            businessSnapshot: true,
          },
        },
      },
    });

    if (!payment) {
      throw new AppError("Payment not found", 404);
    }

    if (payment.status === "SUCCESS") return;

    const settledAmount = Number(payment.amount.mul(100).toString());
    if (!Number.isSafeInteger(Number(event.data.amount)) || Number(event.data.amount) !== settledAmount) {
      throw new AppError("Payment amount mismatch", 400);
    }

    const bussiness = payment.invoice.businessSnapshot as BusinessSnapshot;

    if (
      typeof event.data.currency !== "string" ||
      event.data.currency.toUpperCase() !== bussiness.currency.toUpperCase()
    ) {
      throw new AppError("Payment currency mismatch", 400);
    }

    if (bussiness.currency !== "NGN") {
      throw new AppError(
        "Online payment is currently available for NGN invoices only. Please use the manual payment instructions.",
        400,
      );
    }

    if (payment.paymentScheduleId) {
      const invoice = await prisma.$transaction(async (tx) => {
        // 1. Mark actual payment as successful
        const paymentInvoice = await tx.payment.updateMany({
          where: { id: payment.id, status: "PENDING" },
          data: {
            status: "SUCCESS",
            channel: event.data.channel,
            rawPayload: event,
          },
        });

        if (paymentInvoice.count === 0) return;

        // 2. Mark this installment as paid
        const scheduleUpdate = await tx.paymentSchedule.updateMany({
          where: {
            id: payment.paymentScheduleId!,
            status: "PENDING",
          },
          data: {
            status: "PAID",
          },
        });

        const schedule = await tx.paymentSchedule.findUniqueOrThrow({
          where: { id: payment.paymentScheduleId! },
        });

        // Log activity for schedule payment
        await activityLog(
          {
            userId: payment.invoice.userId,
            type: ActivityType.PAYMENT_RECEIVED,
            description: `Received payment for ${schedule.description} on invoice ${bussiness.invoicePrefix}${bussiness.invoiceNumber}`,
            metadata: {
              invoiceId: payment.invoice.id,
              invoiceSlug: payment.invoice.slug,
            },
          },
          tx,
        );

        // send notification for schedule payment
        await createNotication(
          {
            userId: payment.invoice.userId,
            type: NotificationType.PAYMENT_RECEIVED,
            title: "Payment received",
            message: `Received payment for ${schedule.description} on invoice ${bussiness.invoicePrefix}${bussiness.invoiceNumber}`,
            actionUrl: `/Invoices/public/${payment.invoice.slug}`,
            referenceId: payment.invoice.id,
          },
          tx,
        );

        // 3. Find the next installment
        if (scheduleUpdate.count > 0) {
          const nextSchedule = await tx.paymentSchedule.findFirst({
            where: { invoiceId: payment.invoiceId, status: "ON_HOLD" },
            orderBy: { order: "asc" },
          });

          if (nextSchedule) {
            await tx.paymentSchedule.update({
              where: { id: nextSchedule.id },
              data: { status: "PENDING" },
            });
          }
        }

        // 5. If there are no remaining unpaid schedules,  invoice becomes PAID.
        const remainingSchedules = await tx.paymentSchedule.count({
          where: { invoiceId: payment.invoiceId, status: { not: "PAID" } },
        });

        const updatedInvoice = await tx.invoice.update({
          where: { id: payment.invoiceId },
          data: {
            status: remainingSchedules === 0 ? "PAID" : "PARTIALLY_PAID",
            paidAt: remainingSchedules === 0 ? new Date() : null,
          },
          ...selectInvoice,
        });

        //Record a full payment on installment payment
        if (remainingSchedules === 0) {
          await activityLog(
            {
              userId: updatedInvoice.user.id,
              type: ActivityType.PAYMENT_PAID,
              description: `Invoice ${bussiness.invoicePrefix}${bussiness.invoiceNumber} has been fully paid.`,
              metadata: {
                invoiceId: updatedInvoice.id,
                invoiceSlug: updatedInvoice.slug,
              },
            },
            tx,
          );

          await createNotication(
            {
              userId: payment.invoice.userId,
              type: NotificationType.PAYMENT_PAID,
              title: "Payment received",
              message: `Invoice ${bussiness.invoicePrefix}${bussiness.invoiceNumber} has been paid.`,
              actionUrl: `/Invoices/public/${updatedInvoice.slug}`,
              referenceId: payment.invoice.id,
            },
            tx,
          );
        }

        const inv = {
          user: {
            name: updatedInvoice.user.name,
            email: updatedInvoice.user.email,
          },
          id: updatedInvoice.id,
          slug: updatedInvoice.slug,
          total: schedule.amount,
          clientSnapshot: updatedInvoice.clientSnapshot,
          businessSnapshot: updatedInvoice.businessSnapshot,
          paidAt: updatedInvoice.paidAt,
        };

        return inv;
      });

      if (!invoice) return;

      await sendPaymentConfirmationEmail(invoice);
    } else {
      const invoice = await prisma.$transaction(async (tx) => {
        const paymentUpdate = await tx.payment.updateMany({
          where: { id: payment.id, status: "PENDING" },
          data: {
            status: "SUCCESS",
            channel: event.data.channel,
            rawPayload: event,
          },
        });

        if (paymentUpdate.count === 0) return;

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

        await activityLog(
          {
            userId: payment.invoice.userId,
            type: "PAYMENT_RECEIVED",
            description: `Received payment for invoice ${bussiness.invoicePrefix}${bussiness.invoiceNumber}`,
            metadata: {
              invoiceId: updatedInvoice.id,
              invoiceSlug: updatedInvoice.slug,
            },
          },
          tx,
        );

        await createNotication(
          {
            userId: payment.invoice.userId,
            type: NotificationType.PAYMENT_PAID,
            title: "Invoice fully paid",
            message: `Invoice ${bussiness.invoicePrefix}${bussiness.invoiceNumber} has been fully paid.`,
            actionUrl: `/Invoices/public/${updatedInvoice.slug}`,
            referenceId: payment.invoice.id,
          },
          tx,
        );

        return updatedInvoice;
      });

      if (!invoice) return;
      await sendPaymentConfirmationEmail(invoice);
    }
  }
}
