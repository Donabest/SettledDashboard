import type { Request } from "express";
import { prisma } from "../lib/client.ts";
import type { InvoiceParams } from "../lib/type.ts";
import { invoiceSchema, invoiceSchemaUpdate } from "../lib/zodSchema.ts";
import AppError from "../../utils/appError.ts";
import { catchAsync } from "../../utils/catchAsync.ts";
import { z } from "zod";
import type { status } from "../../generated/prisma/client.ts";

export const createInvoice = catchAsync(async (req: Request, res, next) => {
  const result = invoiceSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      status: "fail",
      errors: result.error.issues,
    });
  }

  const invoice = await prisma.invoice.create({
    data: { ...result.data },
  });

  res.status(200).json({
    status: "success",
    data: invoice,
  });
});

export const getAllInvoice = catchAsync(async (req: Request, res, next) => {
  const { page, sort, limit, fields, ...filterObj } = req.query;

  const selectObj: { [key: string]: boolean } = {};

  if (fields) {
    (fields as string)
      .split(",")
      .forEach((field: string) => (selectObj[field] = true));
  }

  const pages = Number(page) || 1;
  const limits = Number(limit) || 50;
  const skip = (pages - 1) * limits;

  const invoices = await prisma.invoice.findMany({
    where: {
      ...(filterObj.status && { status: filterObj.status as status }),
      ...(filterObj.minAmount && {
        amount: { gte: Number(filterObj.minAmount) },
      }),
    },

    orderBy: sort ? { [sort as string]: "asc" } : { createdAt: "asc" },

    select: Object.keys(selectObj).length > 0 ? selectObj : undefined,

    skip,

    take: limits,
  });

  const invoiceWithExtra = invoices.map((invoice) => ({
    ...invoice,
    isOverdue:
      new Date(invoice.dueDate) < new Date() && invoice.status !== "paid",

    formattedAmount: `₦${invoice.amount.toLocaleString()}`,

    daysUntilDue: Math.ceil(
      (new Date(invoice.dueDate).getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24),
    ),
  }));

  res.status(200).json({
    status: "success",
    length: invoiceWithExtra.length,
    data: {
      invoices: invoiceWithExtra,
    },
  });
});

export const getInvoice = catchAsync(
  async (req: Request<InvoiceParams>, res, next) => {
    const { id } = req.params;
    const invoice = await prisma.invoice.findUnique({
      where: { id },
    });

    if (!invoice) {
      return next(new AppError(`Can't find an Invoice with an ID:${id}`, 404));
    }

    res.status(200).json({
      status: "success",
      data: invoice,
    });
  },
);

export const updateInvoice = catchAsync(
  async (req: Request<InvoiceParams>, res, next) => {
    const id = req.params.id;
    const invoice = await prisma.invoice.findUnique({
      where: { id },
    });

    if (!invoice) {
      return next(new AppError(`Can't find an Invoice with an ID:${id}`, 404));
    }

    const validUpdateInvoice = invoiceSchemaUpdate.safeParse(req.body);

    if (!validUpdateInvoice.success) {
      return res.status(400).json({
        status: "fail",
        message: validUpdateInvoice.error.issues,
      });
    }

    const updateInvoice = await prisma.invoice.update({
      where: { id },
      data: validUpdateInvoice.data,
    });

    res.status(200).json({
      status: "success",
      data: updateInvoice,
    });
  },
);

export const deleteInvoice = catchAsync(
  async (req: Request<InvoiceParams>, res, next) => {
    const id = req.params.id;
    const invoice = await prisma.invoice.findUnique({
      where: { id },
    });

    if (!invoice) {
      return next(new AppError(`Can't find an Invoice with an ID:${id}`, 404));
    }

    await prisma.invoice.delete({
      where: { id },
    });

    res.status(204).json({
      message: "success",
      data: null,
    });
  },
);

export const invoicePaidStats = catchAsync(async (req: Request, res, next) => {
  const [paidStat, unPaidStat] = await Promise.all([
    await prisma.invoice.aggregate({
      _sum: { amount: true },
      _avg: { amount: true },
      _count: { id: true },
      _min: { amount: true },
      _max: { amount: true },
      where: { status: "paid" },
    }),
    await prisma.invoice.aggregate({
      _sum: { amount: true },
      _avg: { amount: true },
      _count: { id: true },
      _min: { amount: true },
      _max: { amount: true },
      where: { status: "unpaid" },
    }),
  ]);
  res.status(200).json({
    status: "success",
    data: { paidStat, unPaidStat },
  });
});

export const getMonthlyPlan = catchAsync(async (req: Request, res, next) => {
  const monthlyPlan = await prisma.$queryRaw`
      SELECT
       TO_CHAR(DATE_TRUNC('month',"createdAt"),'Mon YYYY') as month,
       SUM(amount) as totalAmount,
       CONCAT('₦', TO_CHAR(SUM(amount), 'FM999,999,990')) as formatedTotalAmount,
       COUNT(*)::int as "invoiceCount"
      FROM "invoice"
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
