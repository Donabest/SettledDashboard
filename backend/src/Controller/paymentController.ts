import type { Request } from "express";
import { initializeTransaction } from "../services/paymentService.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import type { BusinessSnapshot, paramInvoice } from "../lib/type.ts";
import crypto from "node:crypto";
import AppError from "../utils/appError.ts";
import {
  paymentQuerySchema,
  paymentRecordSchema,
} from "../schemas/paymentzodSchema.ts";
import { processSuccessfulPayment } from "../helper/processSuccessfulPayment.ts";
import { processFailedPayment } from "../helper/processFailedPayment.ts";
import { prisma } from "../lib/client.ts";
import { nanoid } from "nanoid";
import { createNotication } from "../services/notification.ts";
import { activityLog } from "../services/activityLog.ts";
import { sendPaymentConfirmationEmail } from "../services/sendPaymentConfirmationEmail.ts";
import { selectInvoice } from "../helper/userSelect.ts";
import { APIquery } from "../helper/APIquery.ts";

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

// Browser-facing endpoint for invoice PDFs. It initializes Paystack and sends
// the client straight to the checkout page instead of returning JSON.
export const initializePaymentLink = catchAsync(
  async (req: Request<paramInvoice>, res) => {
    const { invoiceId } = req.params;
    const result = paymentQuerySchema.safeParse(req.query);
    if (!result.success) {
      throw new AppError(result.error.issues[0].message, 400);
    }

    const initialize = await initializeTransaction(
      invoiceId,
      result.data.scheduleId,
    );
    const authorizationUrl = initialize?.data?.authorization_url;
    if (typeof authorizationUrl !== "string") {
      throw new AppError("Could not create the payment checkout link", 502);
    }
    res.redirect(303, authorizationUrl);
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

  const receivedSignature = Buffer.from(signature, "hex");
  const expectedSignature = Buffer.from(hash, "hex");
  if (
    receivedSignature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(receivedSignature, expectedSignature)
  ) {
    throw new AppError("Invalid Paystack signature", 401);
  }

  const event = JSON.parse(req.body.toString());

  await processSuccessfulPayment(event);

  await processFailedPayment(event);

  res.sendStatus(200);
});

export const recordPayment = catchAsync(
  async (req: Request<paramInvoice>, res, next) => {
    const { invoiceId } = req.params;
    const query = paymentQuerySchema.safeParse(req.query);

    if (!query.success) {
      throw new AppError(query.error.issues[0].message, 400);
    }
    const { scheduleId } = query.data;

    const result = paymentRecordSchema.safeParse(req.body);

    if (!result.success)
      throw new AppError(result.error.issues[0].message, 400);

    const invoice = await prisma.invoice.findFirst({
      where: { id: invoiceId, userId: req.user.id },
    });

    if (!invoice) throw new AppError("This invoice does not exist", 404);

    if (invoice.status === "PAID")
      throw new AppError("This invoice is already been paid", 400);

    if (invoice.splitPayment && !scheduleId)
      throw new AppError("This invoice requires installment payment", 400);

    if (!invoice.splitPayment && scheduleId)
      throw new AppError("This invoice does not use installment payments", 400);

    const bussiness = invoice.businessSnapshot as BusinessSnapshot;

    if (scheduleId) {
      const scheduleInvoice = await prisma.$transaction(
        async (tx) => {
          await tx.$queryRaw`SELECT "id" FROM "invoice" WHERE "id" = ${invoice.id} FOR UPDATE`;
          const pendingOnlinePayment = await tx.payment.findFirst({
            where: { invoiceId: invoice.id, status: "PENDING" },
            select: { id: true },
          });
          if (pendingOnlinePayment) {
            throw new AppError(
              "An online payment attempt is still in progress for this invoice.",
              409,
            );
          }

          const schedule = await tx.paymentSchedule.findFirst({
            where: { id: scheduleId, invoiceId },
          });

          if (!schedule) {
            throw new AppError("payment schedule not found", 404);
          }

          if (schedule.status !== "PENDING") {
            throw new AppError(
              "This payment installment is not available",
              400,
            );
          }
          const payment = await tx.payment.create({
            data: {
              userId: req.user.id,
              invoiceId: invoice.id,
              paymentScheduleId: schedule.id,
              reference: result.data.reference || `MANUAL-${nanoid(12)}`,
              amount: schedule.amount,
              status: "SUCCESS",
              paymentMethod: result.data.paymentMethod,
            },
          });

          const updatedSchedule = await tx.paymentSchedule.updateMany({
            where: {
              id: scheduleId,
              invoiceId,
              status: "PENDING",
            },
            data: {
              status: "PAID",
            },
          });

          if (updatedSchedule.count === 0) {
            throw new AppError(
              "This payment installment is no longer available",
              409,
            );
          }

          const paymentUpdated = await tx.paymentSchedule.findUniqueOrThrow({
            where: { id: scheduleId },
          });

          const nextSchedule = await tx.paymentSchedule.findFirst({
            where: { invoiceId: payment.invoiceId, status: "ON_HOLD" },
            orderBy: { order: "asc" },
          });

          if (nextSchedule) {
            await tx.paymentSchedule.update({
              where: { id: nextSchedule.id },
              data: {
                status: "PENDING",
              },
            });
          }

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

          const label = `${bussiness.invoicePrefix}${bussiness.invoiceNumber}`;

          //Record a full payment on installment payment
          await activityLog(
            {
              userId: req.user.id,
              type: "PAYMENT_RECEIVED",
              description: `Received payment for ${schedule.description} on invoice ${label}`,
              metadata: { invoiceId: invoice.id, invoiceSlug: invoice.slug },
            },
            tx,
          );
          await createNotication(
            {
              userId: req.user.id,
              type: "PAYMENT_RECEIVED",
              title: "Payment received",
              message: `Received payment for ${schedule.description} on invoice ${label}`,
              actionUrl: `/Invoices/public/${invoice.slug}`,
              referenceId: invoiceId,
            },
            tx,
          );
          if (remainingSchedules === 0) {
            await activityLog(
              {
                userId: req.user.id,
                type: "PAYMENT_PAID",
                description: `Invoice ${label} has been fully paid.`,
                metadata: { invoiceId: invoice.id, invoiceSlug: invoice.slug },
              },
              tx,
            );
            await createNotication(
              {
                userId: req.user.id,
                type: "PAYMENT_PAID",
                title: "Payment received",
                message: `Invoice ${label} has been paid.`,
                actionUrl: `/Invoices/public/${invoice.slug}`,
                referenceId: invoiceId,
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
            total: paymentUpdated.amount,
            clientSnapshot: updatedInvoice.clientSnapshot,
            businessSnapshot: updatedInvoice.businessSnapshot,
            paidAt: updatedInvoice.paidAt,
          };

          return inv;
        },
        { maxWait: 10000, timeout: 15000 },
      );

      res.status(200).json({
        status: "success",
        message: "Payment recorded successfully",
        data: scheduleInvoice,
      });

      void sendPaymentConfirmationEmail(scheduleInvoice).catch((error) => {
        console.error("Payment confirmation email failed:", error);
      });
    } else {
      const inv = await prisma.$transaction(
        async (tx) => {
          await tx.$queryRaw`SELECT "id" FROM "invoice" WHERE "id" = ${invoice.id} FOR UPDATE`;
          const pendingOnlinePayment = await tx.payment.findFirst({
            where: { invoiceId: invoice.id, status: "PENDING" },
            select: { id: true },
          });
          if (pendingOnlinePayment) {
            throw new AppError(
              "An online payment attempt is still in progress for this invoice.",
              409,
            );
          }

          await tx.payment.create({
            data: {
              userId: req.user.id,
              invoiceId: invoice.id,
              reference: result.data.reference || `MANUAL-${nanoid(12)}`,
              amount: invoice.total,
              status: "SUCCESS",
              paymentMethod: result.data.paymentMethod,
            },
          });

          const invoiceUpdate = await tx.invoice.updateMany({
            where: {
              id: invoice.id,
              status: "UNPAID",
            },
            data: {
              status: "PAID",
              paidAt: new Date(),
            },
          });

          if (invoiceUpdate.count === 0) {
            throw new AppError(
              "Invoice is no longer available for payment",
              409,
            );
          }

          const updatedInvoice = await tx.invoice.findUniqueOrThrow({
            where: { id: invoice.id },
            ...selectInvoice,
          });

          await activityLog(
            {
              userId: req.user.id,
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
              userId: req.user.id,
              type: "PAYMENT_PAID",
              title: "Invoice fully paid",
              message: `Invoice ${bussiness.invoicePrefix}${bussiness.invoiceNumber} has been fully paid.`,
              actionUrl: `/Invoices/public/${updatedInvoice.slug}`,
              referenceId: invoice.id,
            },
            tx,
          );

          return updatedInvoice;
        },
        { maxWait: 10000, timeout: 15000 },
      );

      if (!inv) return;
      res.status(200).json({
        status: "success",
        message: "Payment recorded successfully",
        data: inv,
      });
      void sendPaymentConfirmationEmail(inv).catch((error) => {
        console.error("Payment confirmation email failed:", error);
      });
    }
  },
);

export const getAllPayment = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req);
  const { where, orderBy } = query.paymentQuery();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [payment, total, totalReceived, thisMonth, largest] =
    await prisma.$transaction([
      prisma.payment.findMany({
        where,
        ...query.prismaPage(),
        orderBy,
        include: {
          invoice: {
            select: {
              id: true,
              title: true,
              number: true,
              invRef: true,
              status: true,
              total: true,
              dueDate: true,
              clientSnapshot: true,
              businessSnapshot: true,
            },
          },
          paymentSchedule: {
            select: {
              id: true,
              description: true,
              percentage: true,
              dueDate: true,
            },
          },
        },
      }),
      prisma.payment.count({ where }),
      prisma.payment.aggregate({
        where: { userId: req.user.id, status: "SUCCESS" },
        _sum: { amount: true },
        _avg: { amount: true },
        _count: { _all: true },
      }),
      prisma.payment.aggregate({
        where: {
          userId: req.user.id,
          status: "SUCCESS",
          createdAt: { gte: monthStart },
        },
        _sum: { amount: true },
        _count: { _all: true },
      }),
      prisma.payment.findFirst({
        where: { userId: req.user.id, status: "SUCCESS" },
        orderBy: { amount: "desc" },
        select: { amount: true, invoice: { select: { clientSnapshot: true } } },
      }),
    ]);

  const largestClient = largest?.invoice.clientSnapshot as
    | { name?: string }
    | undefined;

  res.status(200).json({
    status: "success",
    length: payment.length,
    data: payment,
    meta: query.meta(total),
    stats: {
      totalReceived: Number(totalReceived._sum.amount ?? 0),
      successfulPayments: totalReceived._count._all,
      receivedThisMonth: Number(thisMonth._sum.amount ?? 0),
      paymentsThisMonth: thisMonth._count._all,
      averagePayment: Number(totalReceived._avg.amount ?? 0),
      largestPayment: largest ? Number(largest.amount) : 0,
      largestPaymentClient: largestClient?.name ?? "—",
    },
  });
});
