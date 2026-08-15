import type { Request, Response } from "express";
import type { status } from "../../generated/prisma/enums.ts";
import type { invoice } from "../../generated/prisma/client.ts";

type sortBy = "asc" | "desc";

export class invoiceFeatures {
  req: Request;

  constructor(req: Request) {
    this.req = req;
  }

  query() {
    const { page, sort, limit, fields, ...filterObj } = this.req.query;

    const selectObj: { [key: string]: boolean } = {};

    if (fields) {
      (fields as string)
        .split(",")
        .forEach((field: string) => (selectObj[field] = true));
    }

    const pages = Number(page) || 1;
    const limits = Number(limit) || 50;
    const skip = (pages - 1) * limits;

    const direction: sortBy = "asc";

    const whereQuery = {
      where: {
        ...(filterObj.status && { status: filterObj.status as status }),
        ...(filterObj.minAmount && {
          amount: { gte: Number(filterObj.minAmount) },
        }),
      },

      orderBy: sort
        ? { [sort as string]: direction }
        : { createdAt: direction },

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
