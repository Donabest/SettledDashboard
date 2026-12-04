import { prisma } from "../lib/client.ts";
import { dashboardQuerySchema } from "../schemas/dashboardzodSchema.ts";
import AppError from "../utils/appError.ts";
import { catchAsync } from "../utils/catchAsync.ts";
import { getReportData } from "../services/reportService.ts";

export const getDashboardStats = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const result = dashboardQuerySchema.safeParse(req.query);

  if (!result.success) {
    throw new AppError("Invalid date range", 400);
  }

  const { startDate, endDate } = result.data;

  const now = new Date();
  const start = startDate ?? new Date(now.getFullYear(), 0, 1);
  const end = endDate
    ? new Date(endDate.getTime() + 24 * 60 * 60 * 1000)
    : new Date(now.getFullYear() + 1, 0, 1);

  const [paidRevenue, outstanding, overdue, monthlyRevenue, currency] =
    await Promise.all([
      prisma.invoice.aggregate({
        _sum: { total: true },
        _count: { id: true },
        _avg: { total: true },
        where: {
          status: "PAID",
          userId,
          createdAt: {
            gte: start,
            lt: end,
          },
        },
      }),
      prisma.invoice.aggregate({
        _sum: { total: true },
        _count: { id: true },
        where: {
          status: "UNPAID",
          userId,
          createdAt: {
            gte: start,
            lt: end,
          },
        },
      }),
      prisma.invoice.aggregate({
        _sum: { total: true },
        _count: { id: true },
        where: {
          status: "UNPAID",
          userId,
          dueDate: { lt: new Date() },
          createdAt: {
            gte: start,
            lt: end,
          },
        },
      }),

      prisma.$queryRaw<
        {
          month: string;
          revenue: number;
          invoiceCount: number;
        }[]
      >`
      SELECT
       TO_CHAR(DATE_TRUNC('month',"createdAt"),'Mon YYYY') AS month,
       SUM(total) AS revenue,
       COUNT(*)::int AS "invoiceCount"
      FROM "invoice"
      WHERE "userId"=${userId} AND status = 'PAID' AND "createdAt" >= ${start} AND "createdAt" < ${end}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY DATE_TRUNC('month', "createdAt")
    `,

      prisma.userSettings.findUnique({
        where: { userId },
        select: { currency: true },
      }),
    ]);

  const data = {
    currency: currency?.currency,
    period: {
      start,
      end,
    },
    kpis: {
      totalRevenue: paidRevenue._sum.total ?? 0,
      totalOutstanding: outstanding._sum.total ?? 0,
      totalOverdue: overdue._sum.total ?? 0,
    },
    invoiceCounts: {
      paid: paidRevenue._count.id ?? 0,
      outstanding: outstanding._count.id ?? 0,
      overdue: overdue._count.id ?? 0,
    },
    averages: {
      paidInvoiceValue: paidRevenue._avg.total ?? 0,
    },
    monthlyRevenue: monthlyRevenue.map((item) => ({
      month: item.month,
      revenue: Number(item.revenue),
      invoiceCount: item.invoiceCount,
    })),
  };

  res.status(200).json({
    status: "success",
    data,
  });
});

export const getDashboardReport = catchAsync(async (req, res) => {
  const result = dashboardQuerySchema.safeParse(req.query);

  if (!result.success) {
    throw new AppError("Invalid date range", 400);
  }

  const now = new Date();
  const start =
    result.data.startDate ?? new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  const end =
    result.data.endDate ??
    new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
  if (start > end) {
    throw new AppError("End date must be on or after the start date", 400);
  }
  const data = await getReportData(req.user.id, start, end);

  res.status(200).json({ status: "success", data });
});
