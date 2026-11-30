import type { Request, Response } from "express";
import type { invoice, Prisma } from "../../generated/prisma/client.ts";
import {
  safeAPIquery,
  safeClientQuery,
  safeInvoiceQuery,
  safePaymentQuery,
} from "../schemas/queryzodSchema.ts";
import AppError from "../utils/appError.ts";

type sortBy = "asc" | "desc";

type meta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export class APIquery {
  req: Request;

  constructor(req: Request) {
    this.req = req;
  }

  pagination() {
    const result = safeAPIquery.safeParse(this.req.query);

    if (!result.success) {
      throw new AppError(result.error.issues[0].message, 400);
    }

    const { page, limit } = result.data;
    const pages = page || 1;
    const limits = limit || 30;
    const skip = (pages - 1) * limits;

    return {
      page: pages,
      limit: limits,
      skip: (pages - 1) * limits,
      take: limits,
    };
  }

  prismaPage() {
    const { skip, take } = this.pagination();
    return { skip, take };
  }

  invoiceQuery() {
    const result = safeInvoiceQuery.safeParse(this.req.query);

    if (!result.success)
      throw new AppError(result.error.issues[0].message, 400);

    const { status, minAmount, sort, fields, search } = result.data;

    const selectObj: { [key: string]: boolean } = {};

    if (fields) {
      fields.split(",").forEach((field: string) => (selectObj[field] = true));
    }

    const direction: sortBy = "asc";
    const searchFilter: Prisma.invoiceWhereInput | null = search
      ? {
          OR: [
            { clientSnapshot: { path: ["name"], string_contains: search } },
            { title: { contains: search, mode: "insensitive" } },
            { invRef: { contains: search, mode: "insensitive" } },
          ],
        }
      : null;

    const filters: Prisma.invoiceWhereInput = {
      ...(status && { status }),
      ...(minAmount && { total: { gte: minAmount } }),
    };

    const where: Prisma.invoiceWhereInput = searchFilter
      ? { AND: [filters, searchFilter] }
      : filters;

    const select = Object.keys(selectObj).length > 0 ? selectObj : undefined;
    const orderBy = sort ? { [sort]: direction } : { createdAt: direction };

    return { where, select, orderBy };
  }

  clientQuery() {
    const result = safeClientQuery.safeParse(this.req.query);
    if (!result.success)
      throw new AppError(result.error.issues[0].message, 400);

    const { sort, fields, search } = result.data;

    const selectObj: { [key: string]: boolean } = {};

    const direction: sortBy = "asc";

    if (fields) {
      fields.split(",").forEach((field: string) => (selectObj[field] = true));
    }

    const searchFilter: Prisma.ClientWhereInput | null = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
            { address: { contains: search, mode: "insensitive" } },
          ],
        }
      : null;
    const userId = this.req.user.id;

    if (!userId) throw new AppError("Unauthorized", 401);

    const where = {
      AND: [{ userId }, ...(searchFilter ? [searchFilter] : [])],
    };

    const select = Object.keys(selectObj).length > 0 ? selectObj : undefined;

    const orderBy = sort ? { [sort]: direction } : { createdAt: direction };

    return { where, select, orderBy };
  }

  paymentQuery() {
    const result = safePaymentQuery.safeParse(this.req.query);
    if (!result.success)
      throw new AppError(result.error.issues[0].message, 400);

    const { status, date, search, sort } = result.data;
    const filters: Prisma.PaymentWhereInput[] = [];
    if (status) filters.push({ status });

    if (date) {
      const now = new Date();
      const currentMonthStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        1,
      );
      if (date === "THIS_MONTH") {
        filters.push({ createdAt: { gte: currentMonthStart } });
      } else {
        const previousMonthStart = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          1,
        );
        filters.push({
          createdAt: { gte: previousMonthStart, lt: currentMonthStart },
        });
      }
    }

    if (search) {
      const normalizedSearch = search.toLowerCase().replaceAll("_", " ");
      const paymentMethods = [
        "BANK_TRANSFER",
        "BITCOIN",
        "CASH",
        "OTHER",
      ] as const;
      const matchingMethods = paymentMethods.filter((method) =>
        method.toLowerCase().replaceAll("_", " ").includes(normalizedSearch),
      );
      filters.push({
        OR: [
          { id: { contains: search, mode: "insensitive" } },
          { reference: { contains: search, mode: "insensitive" } },
          { channel: { contains: search, mode: "insensitive" } },
          ...(matchingMethods.length
            ? [{ paymentMethod: { in: [...matchingMethods] } }]
            : []),
          {
            invoice: {
              title: { contains: search, mode: "insensitive" },
            },
          },
          {
            invoice: {
              invRef: { contains: search, mode: "insensitive" },
            },
          },
          {
            invoice: {
              number: { contains: search, mode: "insensitive" },
            },
          },
          {
            invoice: {
              clientSnapshot: {
                path: ["name"],
                string_contains: search,
              },
            },
          },
        ],
      });
    }

    const where: Prisma.PaymentWhereInput = {
      userId: this.req.user.id,
      AND: filters,
    };
    const orderBy = sort ? { [sort]: "desc" as const } : { createdAt: "desc" as const };
    return { where, orderBy };
  }

  meta(total: number) {
    const { page, limit } = this.pagination();
    return {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }
}

export function SendExtraInvoice(
  invoices: invoice[],
  res: Response,
  meta: meta,
) {
  const invoiceWithExtra = invoices.map((invoice) => ({
    ...invoice,
    ...(invoice.status !== "PAID" && {
      isOverdue: new Date(invoice.dueDate) < new Date(),
    }),

    ...(invoice.status !== "PAID" &&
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
    meta,
  });
}
