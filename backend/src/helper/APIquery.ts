import type { Request, Response } from "express";
import type { invoice } from "../../generated/prisma/client.ts";
import {
  safeAPIquery,
  safeClientQuery,
  safeInvoiceQuery,
} from "../schemas/queryzodSchema.ts";
import AppError from "../utils/appError.ts";

type sortBy = "asc" | "desc";

export class APIquery {
  req: Request;

  constructor(req: Request) {
    this.req = req;
  }

  query() {
    const result = safeAPIquery.safeParse(this.req.query);

    if (!result.success) {
      throw new AppError(result.error.issues[0].message, 400);
    }

    const { page, limit } = result.data;
    const pages = page || 1;
    const limits = limit || 50;
    const skip = (pages - 1) * limits;

    const generalQuery = {
      skip,
      take: limits,
    };

    return generalQuery;
  }

  invoiceQuery() {
    const result = safeInvoiceQuery.safeParse(this.req.query);

    if (!result.success)
      throw new AppError(result.error.issues[0].message, 400);

    const { status, minAmount, sort, fields } = result.data;

    const selectObj: { [key: string]: boolean } = {};

    if (fields) {
      fields.split(",").forEach((field: string) => (selectObj[field] = true));
    }

    const direction: sortBy = "asc";

    const invQuery = {
      where: {
        ...(status && { status: status }),
        ...(minAmount && { total: { gte: minAmount } }),
      },
      select: Object.keys(selectObj).length > 0 ? selectObj : undefined,
      orderBy: sort ? { [sort]: direction } : { createdAt: direction },
    };

    return invQuery;
  }

  clientQuery() {
    const result = safeClientQuery.safeParse(this.req.query);
    if (!result.success)
      throw new AppError(result.error.issues[0].message, 400);

    const { sort, fields } = result.data;

    const selectObj: { [key: string]: boolean } = {};

    if (fields) {
      fields.split(",").forEach((field: string) => (selectObj[field] = true));
    }

    const direction: sortBy = "asc";
    const clQuery = {
      select: Object.keys(selectObj).length > 0 ? selectObj : undefined,
      orderBy: sort ? { [sort]: direction } : { createdAt: direction },
    };

    return clQuery;
  }
}

export function SendExtraInvoice(invoices: invoice[], res: Response) {
  const invoiceWithExtra = invoices.map((invoice) => ({
    ...invoice,
    ...(invoice.status !== "paid" && {
      isOverdue: new Date(invoice.dueDate) < new Date(),
    }),

    ...(invoice.total && {
      formattedAmount: `₦${invoice.total.toLocaleString()}`,
    }),

    ...(invoice.status !== "paid" &&
      invoice.dueDate && {
        daysUntilDue: Math.ceil(
          (new Date(invoice.dueDate).getTime() - new Date().getTime()) /
            (1000 * 60 * 60 * 24),
        ),
      }),
  }));

  return res.status(200).json({
    status: "success",
    length: invoiceWithExtra.length,
    data: {
      invoices: invoiceWithExtra,
    },
  });
}
