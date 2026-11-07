import type { Request } from "express";
import { APIquery } from "../helper/APIquery.ts";
import { prisma } from "../lib/client.ts";
import { catchAsync } from "../utils/catchAsync.ts";

export const getAllInvoiceNotications = catchAsync(
  async (req: Request, res, next) => {
    const query = new APIquery(req).query();

    const notification = await prisma.notification.findMany({
      where: { userId: req.user.id },
      ...query,
    });

    res.status(200).json({
      status: "success",
      data: notification,
    });
  },
);
