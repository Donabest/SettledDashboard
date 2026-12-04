import type { Request } from "express";
import { APIquery } from "../helper/APIquery.ts";
import { prisma } from "../lib/client.ts";
import { catchAsync } from "../utils/catchAsync.ts";

export const getAllInvoiceActivity = catchAsync(
  async (req: Request, res, next) => {
    const query = new APIquery(req);
    const { where, orderBy } = query.activityQuery();
    const pagination = query.prismaPage();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [activity, total, todayCount, paymentCount] =
      await prisma.$transaction([
        prisma.activity.findMany({
          where,
          ...pagination,
          orderBy,
        }),
        prisma.activity.count({ where }),
        prisma.activity.count({
          where: { userId: req.user.id, createdAt: { gte: today } },
        }),
        prisma.activity.count({
          where: {
            userId: req.user.id,
            type: {
              in: [
                "PAYMENT_INITIALIZED",
                "PAYMENT_RECEIVED",
                "PAYMENT_FAILED",
                "PAYMENT_PAID",
              ],
            },
          },
        }),
      ]);

    res.status(200).json({
      status: "success",
      length: activity.length,
      activities: activity,
      meta: query.meta(total),
      stats: { todayCount, paymentCount },
    });
  },
);
