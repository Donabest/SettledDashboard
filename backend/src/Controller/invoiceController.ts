import type { Request } from "express";
import { prisma } from "../lib/client.ts";
import { invoiceSchemaUpdate } from "../schemas/invoicezodSchema.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import { APIquery, SendExtraInvoice } from "../helper/APIquery.ts";
import * as factory from "./handleFactory.ts";
import type { paramId, paramSlug } from "../lib/type.ts";
import AppError from "../utils/appError.ts";
import * as service from "../services/invoiceService.ts";

export const createInvoice = catchAsync(async (req: Request, res, next) => {
  const invoice = await service.invoiceService(req);
  res.status(200).json({
    status: "success",
    invoices: invoice,
  });
});

export const updateInvoice = catchAsync(
  async (req: Request<paramId>, res, next) => {
    const updateInvoice = await service.updateInvoice(req);
    res.status(200).json({
      status: "success",
      updateInvoice,
    });
  },
);

export const getInvoice = factory.getOne(prisma.invoice);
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
