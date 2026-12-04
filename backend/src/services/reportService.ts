import { prisma } from "../lib/client.ts";

type ReportSummary = {
  invoiceCount: number;
  paidInvoiceCount: number;
  invoiceTotal: number;
  averageInvoice: number;
  received: number;
  outstanding: number;
  overdue: number;
  outstandingCount: number;
  overdueCount: number;
};

function asNumber(value: unknown) {
  return Number(value ?? 0);
}

async function summarizePeriod(
  userId: string,
  start: Date,
  end: Date,
): Promise<ReportSummary> {
  const where = { userId, createdAt: { gte: start, lt: end } };
  const [invoices, paidInvoiceCount, payments, balanceRows] = await Promise.all(
    [
      prisma.invoice.aggregate({
        where,
        _count: { _all: true },
        _sum: { total: true },
        _avg: { total: true },
      }),
      prisma.invoice.count({ where: { ...where, status: "PAID" } }),
      prisma.payment.aggregate({
        where: {
          userId,
          status: "SUCCESS",
          createdAt: { gte: start, lt: end },
        },
        _sum: { amount: true },
      }),
      prisma.$queryRaw<
        {
          outstanding: unknown;
          overdue: unknown;
          outstandingCount: number;
          overdueCount: number;
        }[]
      >`
      SELECT
        COALESCE(SUM(GREATEST(i.total - COALESCE(paid.amount, 0), 0)) FILTER (
          WHERE i.status IN ('UNPAID', 'PARTIALLY_PAID')
        ), 0) AS outstanding,
        COALESCE(SUM(GREATEST(i.total - COALESCE(paid.amount, 0), 0)) FILTER (
          WHERE i.status IN ('UNPAID', 'PARTIALLY_PAID') AND i."dueDate" < NOW()
        ), 0) AS overdue,
        COUNT(i.id) FILTER (
          WHERE i.status IN ('UNPAID', 'PARTIALLY_PAID')
        )::int AS "outstandingCount",
        COUNT(i.id) FILTER (
          WHERE i.status IN ('UNPAID', 'PARTIALLY_PAID') AND i."dueDate" < NOW()
        )::int AS "overdueCount"
      FROM "invoice" i
      LEFT JOIN (
        SELECT "invoiceId", SUM(amount) AS amount
        FROM "Payment"
        WHERE status = 'SUCCESS'
        GROUP BY "invoiceId"
      ) paid ON paid."invoiceId" = i.id
      WHERE i."userId" = ${userId}
        AND i."createdAt" >= ${start}
        AND i."createdAt" < ${end}
    `,
    ],
  );

  const balances = balanceRows[0];
  return {
    invoiceCount: invoices._count._all,
    paidInvoiceCount,
    invoiceTotal: asNumber(invoices._sum.total),
    averageInvoice: asNumber(invoices._avg.total),
    received: asNumber(payments._sum.amount),
    outstanding: asNumber(balances?.outstanding),
    overdue: asNumber(balances?.overdue),
    outstandingCount: balances?.outstandingCount ?? 0,
    overdueCount: balances?.overdueCount ?? 0,
  };
}

function percentChange(current: number, previous: number) {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export async function getReportData(
  userId: string,
  start: Date,
  endInclusive: Date,
) {
  const endExclusive = new Date(endInclusive);
  endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);
  const periodLength = endExclusive.getTime() - start.getTime();
  const previousStart = new Date(start.getTime() - periodLength);

  const [
    current,
    previous,
    settings,
    monthlyPaidRows,
    monthlyOpenRows,
    topClientRows,
  ] = await Promise.all([
    summarizePeriod(userId, start, endExclusive),
    summarizePeriod(userId, previousStart, start),
    prisma.userSettings.findUnique({
      where: { userId },
      select: { currency: true },
    }),
    prisma.$queryRaw<{ month: string; paid: unknown }[]>`
        SELECT
          TO_CHAR(DATE_TRUNC('month', p."createdAt"), 'Mon YYYY') AS month,
          COALESCE(SUM(p.amount), 0) AS paid
        FROM "Payment" p
        WHERE p."userId" = ${userId}
          AND p.status = 'SUCCESS'
          AND p."createdAt" >= ${start}
          AND p."createdAt" < ${endExclusive}
        GROUP BY DATE_TRUNC('month', p."createdAt")
        ORDER BY DATE_TRUNC('month', p."createdAt")
      `,
    prisma.$queryRaw<{ month: string; pending: unknown }[]>`
        SELECT
          TO_CHAR(DATE_TRUNC('month', i."createdAt"), 'Mon YYYY') AS month,
          COALESCE(SUM(GREATEST(i.total - COALESCE(paid.amount, 0), 0)) FILTER (
            WHERE i.status IN ('UNPAID', 'PARTIALLY_PAID')
          ), 0) AS pending
        FROM "invoice" i
        LEFT JOIN (
          SELECT "invoiceId", SUM(amount) AS amount
          FROM "Payment"
          WHERE status = 'SUCCESS'
          GROUP BY "invoiceId"
        ) paid ON paid."invoiceId" = i.id
        WHERE i."userId" = ${userId}
          AND i."createdAt" >= ${start}
          AND i."createdAt" < ${endExclusive}
        GROUP BY DATE_TRUNC('month', i."createdAt")
        ORDER BY DATE_TRUNC('month', i."createdAt")
      `,
    prisma.$queryRaw<
      { id: string; name: string; invoiceCount: number; revenue: unknown }[]
    >`
        SELECT
          c.id,
          c.name,
          COUNT(DISTINCT i.id)::int AS "invoiceCount",
          SUM(p.amount) AS revenue
        FROM "Payment" p
        JOIN "invoice" i ON i.id = p."invoiceId"
        JOIN "Client" c ON c.id = i."clientId"
        WHERE p."userId" = ${userId}
          AND p.status = 'SUCCESS'
          AND p."createdAt" >= ${start}
          AND p."createdAt" < ${endExclusive}
        GROUP BY c.id, c.name
        ORDER BY SUM(p.amount) DESC
        LIMIT 5
      `,
  ]);

  const collectionRate = current.invoiceCount
    ? (current.paidInvoiceCount / current.invoiceCount) * 100
    : 0;
  const previousCollectionRate = previous.invoiceCount
    ? (previous.paidInvoiceCount / previous.invoiceCount) * 100
    : 0;
  const collectedForIssuedInvoices = Math.max(
    0,
    Math.min(current.invoiceTotal, current.invoiceTotal - current.outstanding),
  );

  const monthValues = new Map<string, { paid: number; pending: number }>();
  const monthLabel = new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const monthCursor = new Date(
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1),
  );
  const finalMonth = new Date(
    Date.UTC(endInclusive.getUTCFullYear(), endInclusive.getUTCMonth(), 1),
  );
  while (monthCursor <= finalMonth) {
    monthValues.set(monthLabel.format(monthCursor), { paid: 0, pending: 0 });
    monthCursor.setUTCMonth(monthCursor.getUTCMonth() + 1);
  }
  for (const row of monthlyPaidRows) {
    const value = monthValues.get(row.month) ?? { paid: 0, pending: 0 };
    value.paid = asNumber(row.paid);
    monthValues.set(row.month, value);
  }
  for (const row of monthlyOpenRows) {
    const value = monthValues.get(row.month) ?? { paid: 0, pending: 0 };
    value.pending = asNumber(row.pending);
    monthValues.set(row.month, value);
  }

  return {
    currency: settings?.currency ?? "NGN",
    period: { startDate: start, endDate: endInclusive },
    kpis: {
      totalRevenue: current.received,
      paymentRate: collectionRate,
      totalOutstanding: current.outstanding,
      totalOverdue: current.overdue,
      averageInvoice: current.averageInvoice,
    },
    invoiceCounts: {
      total: current.invoiceCount,
      paid: current.paidInvoiceCount,
      outstanding: current.outstandingCount,
      overdue: current.overdueCount,
    },
    collectionHealth: {
      collected: collectedForIssuedInvoices,
      outstanding: Math.max(0, current.outstanding - current.overdue),
      overdue: current.overdue,
      rate: current.invoiceTotal
        ? (collectedForIssuedInvoices / current.invoiceTotal) * 100
        : 0,
    },
    comparisons: {
      revenue: percentChange(current.received, previous.received),
      paymentRate: collectionRate - previousCollectionRate,
      outstanding: percentChange(current.outstanding, previous.outstanding),
      averageInvoice: percentChange(
        current.averageInvoice,
        previous.averageInvoice,
      ),
    },
    monthlyRevenue: Array.from(monthValues, ([month, values]) => ({
      month,
      ...values,
    })),
    topClients: topClientRows.map((row) => ({
      id: row.id,
      name: row.name,
      invoiceCount: row.invoiceCount,
      paid: asNumber(row.revenue),
      share: current.received
        ? (asNumber(row.revenue) / current.received) * 100
        : 0,
    })),
  };
}
