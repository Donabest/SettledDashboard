import type { Request } from "express";
import { APIquery } from "../helper/APIquery.ts";
import { prisma } from "../lib/client.ts";
import { catchAsync } from "../utils/catchAsync.ts";

export const getAllInvoiceActivity = catchAsync(
  async (req: Request, res, next) => {
    const query = new APIquery(req);
    const pagination = query.pagination();

    const [activity, total] = await prisma.$transaction([
      prisma.activity.findMany({
        where: { userId: req.user.id },
        ...pagination,
        orderBy: { createdAt: "asc" },
      }),
      prisma.activity.count(),
    ]);

    res.status(200).json({
      status: "succcess",
      length: activity.length,
      activities: activity,
      meta: query.meta(total),
    });
  },
);
