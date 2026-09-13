import type { Request, Response } from "express";
import slugify from "slugify";
import { prisma } from "../lib/client.ts";
import type { paramId } from "../lib/type.ts";

import {
  invoiceSchema,
  invoiceSchemaUpdate,
} from "../schemas/invoicezodSchema.ts";
import AppError from "../utils/appError.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import type { invoice } from "../../generated/prisma/client.ts";
import { APIquery, SendExtraInvoice } from "../helper/Apiquery.ts";
import { safeInvoiceQuery } from "../schemas/queryzodSchema.ts";

type sortBy = "asc" | "desc";

function sendResponse(
  res: Response,
  invoice: invoice | null,
  statusCode: number,
) {
  res.status(statusCode).json({
    status: "success",
    data: invoice,
  });
}

export const createInvoice = catchAsync(async (req, res, next) => {
  const result = invoiceSchema.safeParse(req.body);

  if (!result.success) {
    return next(new AppError(result.error.issues[0].message, 400));
  }

  const slug = slugify(result.data.title, { lower: true });

  const invoice = await prisma.invoice.create({
    data: { ...result.data, userId: req.user.id, slug },
  });

  sendResponse(res, invoice, 201);
});

export const getAllMyInvoice = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req).query();
  const { where, ...invoiceQuery } = new APIquery(req).invoiceQuery();
  const invoices = await prisma.invoice.findMany({
    where: {
      ...where,
      userId: req.user.id,
    },
    ...invoiceQuery,
    ...query,
  });

  SendExtraInvoice(invoices, res);
});

export const getInvoice = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const { id } = req.params;
    const invoice = await prisma.invoice.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!invoice) {
      return next(new AppError(`Can't find an Invoice with an ID:${id}`, 404));
    }

    sendResponse(res, invoice, 200);
  },
);

export const updateInvoice = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const id = req.params.id;
    const invoice = await prisma.invoice.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!invoice) {
      return next(new AppError(`Can't find an Invoice with an ID:${id}`, 404));
    }

    const validUpdateInvoice = invoiceSchemaUpdate.safeParse(req.body);

    if (!validUpdateInvoice.success) {
      return next(
        new AppError(validUpdateInvoice.error.issues[0].message, 400),
      );
    }

    const updateInvoice = await prisma.invoice.update({
      where: { id },
      data: validUpdateInvoice.data,
    });

    sendResponse(res, updateInvoice, 200);
  },
);

export const deleteInvoice = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const id = req.params.id;
    const invoice = await prisma.invoice.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!invoice) {
      return next(new AppError(`Can't find an Invoice with an ID:${id}`, 404));
    }

    await prisma.invoice.delete({
      where: { id, userId: req.user.id },
    });

    sendResponse(res, null, 204);
  },
);

export const invoicePaidStats = catchAsync(async (req, res, next) => {
  const [paidStat, unPaidStat] = await Promise.all([
    await prisma.invoice.aggregate({
      _sum: { amount: true },
      _avg: { amount: true },
      _count: { id: true },
      _min: { amount: true },
      _max: { amount: true },
      where: { status: "paid", userId: req.user.id },
    }),
    await prisma.invoice.aggregate({
      _sum: { amount: true },
      _avg: { amount: true },
      _count: { id: true },
      _min: { amount: true },
      _max: { amount: true },
      where: { status: "unpaid", userId: req.user.id },
    }),
  ]);

  res.status(200).json({
    status: "success",
    data: { paidStat, unPaidStat },
  });
});

export const getMonthlyPlan = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const monthlyPlan = await prisma.$queryRaw`
      SELECT
       TO_CHAR(DATE_TRUNC('month',"createdAt"),'Mon YYYY') as month,
       SUM(amount) as totalAmount,
       CONCAT('₦', TO_CHAR(SUM(amount), 'FM999,999,990')) as formatedTotalAmount,
       COUNT(*)::int as "invoiceCount"
      FROM "invoice"
      WHERE "userId"=${userId}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY DATE_TRUNC('month', "createdAt")
    `;
  res.status(200).json({
    status: "success",
    data: {
      InvoiceMonthlyPlan: monthlyPlan,
    },
  });
});

export const getAllInvoice = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req).query();
  const { where, ...invoiceQuery } = new APIquery(req).invoiceQuery();
  const invoices = await prisma.invoice.findMany({
    where: {
      ...where,
    },
    ...invoiceQuery,
    ...query,
  });
  SendExtraInvoice(invoices, res);
});
