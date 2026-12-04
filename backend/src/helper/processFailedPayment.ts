import { prisma } from "../lib/client.ts";
import type { BusinessSnapshot } from "../lib/type.ts";
import { activityLog } from "../services/activityLog.ts";
import { createNotication } from "../services/notification.ts";
import AppError from "../utils/appError.ts";

export async function processFailedPayment(event: any) {
  if (event.event === "charge.failed") {
    const reference = event.data.reference;

    // 1) find failed payment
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

    if (payment.status !== "PENDING") return;

    const bussiness = payment.invoice.businessSnapshot as BusinessSnapshot;

    await prisma.$transaction(async (tx) => {
      // 2) update the payment
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "FAILED",
          channel: event.data.channel,
          rawPayload: event,
        },
      });

      // create an activity
      await activityLog(
        {
          userId: payment.invoice.userId,
          type: "PAYMENT_FAILED",
          description: `Payment failed for invoice ${bussiness.invoicePrefix}${bussiness.invoiceNumber}.`,
          metadata: {
            invoiceId: payment.invoice.id,
            invoiceSlug: payment.invoice.slug,
          },
        },
        tx,
      );

      // 3) create a notification
      await createNotication(
        {
          userId: payment.invoice.userId,
          type: "PAYMENT_FAILED",
          title: "Payment failed",
          message: `A payment attempt for invoice ${bussiness.invoicePrefix}${bussiness.invoiceNumber} was unsuccessful.`,
          actionUrl: `/Invoices/public/${payment.invoice.slug}`,
          referenceId: payment.invoice.id,
        },
        tx,
      );
    });
  }
}
