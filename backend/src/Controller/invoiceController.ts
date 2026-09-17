import type { Request } from "express";
import { prisma } from "../lib/client.ts";
import { invoiceSchemaUpdate } from "../schemas/invoicezodSchema.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import { APIquery, SendExtraInvoice } from "../helper/APIquery.ts";
import * as factory from "./handleFactory.ts";
import type { paramId, paramSlug } from "../lib/type.ts";
import AppError from "../utils/appError.ts";
import * as service from "../services/invoiceService.ts";
import { calculateInvoiceTotal } from "../services/calculation.ts";

export const createInvoice = catchAsync(async (req: Request, res, next) => {
  const invoice = await service.invoiceService(req);
  res.status(200).json({
    status: "success",
    invoices: invoice,
  });
});

export const getInvoice = factory.getOne(prisma.invoice);

export const updateInvoice = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const updateInvoice = await service.updateInvoice(req);
    res.status(200).json({
      status: "success",
      updateInvoice,
    });
  },
);
export const deleteInvoice = factory.deleteOne(prisma.invoice);

export const getViewInvoice = catchAsync(
  async (req: Request<paramSlug>, res, next) => {
    const { slug } = req.params;
    const invoice = await prisma.invoice.findUnique({ where: { slug } });
    if (!invoice)
      return next(new AppError(`Invoice with (${slug}) doesn't exist`, 400));

    res.status(200).json({
      status: "success",
      invoice: {
        ...invoice,
        ...(invoice.status !== "paid" && {
          isOverdue: new Date(invoice.dueDate) < new Date(),
        }),

        formattedAmount: `₦${invoice.total.toLocaleString()}`,

        ...(invoice.status !== "paid" && {
          daysUntilDue: Math.ceil(
            (new Date(invoice.dueDate).getTime() - new Date().getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        }),
      },
    });
  },
);

export const getAllMyInvoice = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req).query();
  const { where, orderBy } = new APIquery(req).invoiceQuery();
  const invoices = await prisma.invoice.findMany({
    where: {
      ...where,
      userId: req.user.id,
    },
    orderBy,
    ...query,
    include: {
      items: true,
    },
  });

  SendExtraInvoice(invoices, res);
});

export const getAllInvoice = catchAsync(async (req: Request, res, next) => {
  const query = new APIquery(req).query();
  const { where, orderBy } = new APIquery(req).invoiceQuery();
  const invoices = await prisma.invoice.findMany({
    where: {
      ...where,
    },
    orderBy,
    ...query,
    include: {
      items: true,
    },
  });
  SendExtraInvoice(invoices, res);
});

export const invoicePaidStats = catchAsync(async (req, res, next) => {
  const [paidStat, unPaidStat] = await Promise.all([
    await prisma.invoice.aggregate({
      _sum: { total: true },
      _avg: { total: true },
      _count: { id: true },
      _min: { total: true },
      _max: { total: true },
      where: { status: "paid", userId: req.user.id },
    }),
    await prisma.invoice.aggregate({
      _sum: { total: true },
      _avg: { total: true },
      _count: { id: true },
      _min: { total: true },
      _max: { total: true },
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
       SUM(total) as totalAmount,
       CONCAT('₦', TO_CHAR(SUM(total), 'FM999,999,990')) as formatedTotalAmount,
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
