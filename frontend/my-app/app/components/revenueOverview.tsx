"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ReportData } from "../services/reportApi";
import { formatMoney } from "../utils/format";

function RevenueOverview({
  report,
  isLoading,
}: {
  report?: ReportData;
  isLoading: boolean;
}) {
  if (isLoading && !report) {
    return <div className="h-104 animate-pulse border border-border bg-card" />;
  }

  return (
    <article className="min-w-0 border border-border bg-card p-4 sm:p-5">
      <div>
        <p className="font-unbounded text-[10px] font-bold uppercase tracking-wide text-muted">
          Revenue overview
        </p>
        <p className="mt-2 text-xs text-muted">
          Payments received and open balances on invoices issued this year
        </p>
      </div>
      <div className="my-5 flex items-center gap-5 text-xs text-muted">
        <span className="flex items-center gap-2">
          <i className="h-2 w-2 rounded-full bg-[#c9a96e]" />
          Received
        </span>
        <span className="flex items-center gap-2">
          <i className="h-2 w-2 rounded-full bg-[#8b909f]" />
          Open balance
        </span>
      </div>
      {!report ? (
        <div className="flex h-72 items-center justify-center text-sm text-muted">
          Revenue overview could not be loaded.
        </div>
      ) : report.monthlyRevenue.every(
          (month) => month.paid === 0 && month.pending === 0,
        ) ? (
        <div className="flex h-72 items-center justify-center text-sm text-muted">
          No invoice or payment activity this year.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={288}>
          <AreaChart
            data={report.monthlyRevenue}
            margin={{ top: 4, right: 8, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="dashboardPaid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#c9a96e" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#c9a96e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="dashboardOpen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b909f" stopOpacity={0.13} />
                <stop offset="95%" stopColor="#8b909f" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: "#9699a6", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#9699a6", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value: number) =>
                new Intl.NumberFormat("en", {
                  notation: "compact",
                  maximumFractionDigits: 1,
                }).format(value)
              }
            />
            <Tooltip
              formatter={(value) =>
                formatMoney(Number(value ?? 0), report.currency)
              }
              contentStyle={{
                background: "#0c0e13",
                border: "1px solid #343843",
                borderRadius: 0,
                color: "#fff",
                fontSize: 11,
                lineHeight: 1.4,
                padding: "6px 8px",
              }}
              labelStyle={{ color: "#9699a6", fontSize: 10, marginBottom: 4 }}
              itemStyle={{ fontSize: 11, padding: 0 }}
            />
            <Area
              type="monotone"
              dataKey="pending"
              name="Open balance"
              stroke="#8b909f"
              strokeWidth={1.5}
              fill="url(#dashboardOpen)"
            />
            <Area
              type="monotone"
              dataKey="paid"
              name="Received"
              stroke="#c9a96e"
              strokeWidth={2}
              fill="url(#dashboardPaid)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </article>
  );
}

export default RevenueOverview;
