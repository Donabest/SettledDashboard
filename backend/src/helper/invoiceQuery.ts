import type { NextFunction, Request, Response } from "express";
import type { status } from "../../generated/prisma/enums.ts";
import type { invoice } from "../../generated/prisma/client.ts";
import { safeInvoiceQuery } from "../schemas/invoiceQueryzodSchema.ts";
import AppError from "../utils/appError.ts";

type sortBy = "asc" | "desc";

export class invoiceFeatures {
  req: Request;

  constructor(req: Request) {
    this.req = req;
  }

  query() {
    const result = safeInvoiceQuery.safeParse(this.req.query);

    if (!result.success) {
      throw new AppError(result.error.issues[0].message, 400);
    }

    const { page, limit, sort, fields, status, minAmount } = result.data;

    const selectObj: { [key: string]: boolean } = {};

    if (fields) {
      fields.split(",").forEach((field: string) => (selectObj[field] = true));
    }

    const pages = page || 1;
    const limits = limit || 50;
    const skip = (pages - 1) * limits;

    const direction: sortBy = "asc";

    const whereQuery = {
      where: {
        ...(status && { status: status }),
        ...(minAmount && {
          amount: { gte: minAmount },
        }),
      },

      orderBy: sort ? { [sort]: direction } : { createdAt: direction },

      select: Object.keys(selectObj).length > 0 ? selectObj : undefined,

      skip,

      take: limits,
    };

    return whereQuery;
  }
}

export function SendExtraInvoice(invoices: invoice[], res: Response) {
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

  return res.status(200).json({
    status: "success",
    length: invoiceWithExtra.length,
    data: {
      invoices: invoiceWithExtra,
    },
  });
}
