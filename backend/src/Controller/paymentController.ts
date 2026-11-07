import type { Request } from "express";
import { initializeTransaction } from "../services/paymentService.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import type { BusinessSnapshot, paramInvoice } from "../lib/type.ts";
import crypto from "node:crypto";
import AppError from "../utils/appError.ts";
import { prisma } from "../lib/client.ts";
import { paymentQuerySchema } from "../schemas/paymentzodSchema.ts";
import { activityLog } from "../services/activityLog.ts";
import { createNotication } from "../services/notification.ts";
import { NotificationType } from "../../generated/prisma/enums.ts";
import { processSuccessfulPayment } from "../helper/processSuccessfulPayment.ts";
import { processFailedPayment } from "../helper/processFailedPayment.ts";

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

  await processSuccessfulPayment(event);

  await processFailedPayment(event);

  res.sendStatus(200);
});
