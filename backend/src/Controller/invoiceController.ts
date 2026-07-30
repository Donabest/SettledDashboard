import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/client.ts";
import type { InvoiceParams } from "../lib/type.ts";
import { invoiceSchema } from "../lib/zodSchema.ts";

export async function createInvoice(req: Request, res: Response) {
  try {
    const result = invoiceSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        status: "fail",
        errors: result.error.issues,
      });
    }
    const invoice = await prisma.invoice.createMany({
      data: { ...result.data },
      skipDuplicates: true,
    });

    res.status(200).json({
      status: "success",
      data: invoice,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}

export async function getAllInvoice(req: Request, res: Response) {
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
  try {
    const invoices = await prisma.invoice.findMany({
      where: {
        ...(filterObj.status && { status: filterObj.status as string }),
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
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}

export async function getInvoice(req: Request<InvoiceParams>, res: Response) {
  try {
    const { id } = req.params;
    const invoice = await prisma.invoice.findUnique({
      where: { id },
    });
    res.status(200).json({
      status: "success",
      data: invoice,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}

export async function updateInvoice(
  req: Request<InvoiceParams>,
  res: Response,
) {
  try {
    const id = req.params.id;
    const invoice = await prisma.invoice.update({
      where: { id },
      data: req.body,
    });
    res.status(200).json({
      status: "success",
      data: invoice,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}

export async function deleteInvoice(
  req: Request<InvoiceParams>,
  res: Response,
) {
  try {
    const id = req.params.id;
    await prisma.invoice.delete({
      where: { id },
    });
    res.status(204).json({
      message: "success",
      data: null,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}

export async function invoicePaidStats(req: Request, res: Response) {
  try {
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
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}

export async function getMonthlyPlan(req: Request, res: Response) {
  try {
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
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}
