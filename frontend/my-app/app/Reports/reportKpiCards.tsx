import {
  ArrowDownRight,
  ArrowUpRight,
  FileText,
  Landmark,
  Percent,
  Wallet,
} from "lucide-react";
import { formatMoney } from "../utils/format";
import type { ReportData } from "../services/reportApi";

type Props = { report: ReportData };

function Change({
  value,
  inverse = false,
  points = false,
}: {
  value: number;
  inverse?: boolean;
  points?: boolean;
}) {
  const positive = inverse ? value < 0 : value > 0;
  const Icon = value < 0 ? ArrowDownRight : ArrowUpRight;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs ${value === 0 ? "text-muted" : positive ? "text-primary" : "text-rose-300"}`}
    >
      {value !== 0 && <Icon size={13} />}
      {value > 0 ? "+" : ""}
      {value.toFixed(1)}
      {points ? " pp" : "%"}
    </span>
  );
}

export function ReportKpiCards({ report }: Props) {
  const cards = [
    {
      label: "Revenue received",
      value: formatMoney(report.kpis.totalRevenue, report.currency),
      change: report.comparisons.revenue,
      detail: "vs previous period",
      icon: Landmark,
    },
    {
      label: "Payment rate",
      value: `${report.kpis.paymentRate.toFixed(1)}%`,
      change: report.comparisons.paymentRate,
      detail: `${report.invoiceCounts.paid} of ${report.invoiceCounts.total} invoices paid`,
      icon: Percent,
      points: true,
    },
    {
      label: "Outstanding",
      value: formatMoney(report.kpis.totalOutstanding, report.currency),
      change: report.comparisons.outstanding,
      detail: `${report.invoiceCounts.outstanding} invoices awaiting payment`,
      icon: Wallet,
      inverse: true,
    },
    {
      label: "Average invoice",
      value: formatMoney(report.kpis.averageInvoice, report.currency),
      change: report.comparisons.averageInvoice,
      detail: "per invoice issued",
      icon: FileText,
    },
  ];

  return (
    <section className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(
        ({ label, value, change, detail, icon: Icon, points, inverse }) => (
          <article
            key={label}
            className="border border-border bg-card px-5 py-4"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="font-unbounded text-[10px] font-bold uppercase tracking-wide text-muted">
                {label}
              </p>
              <Icon size={15} className="text-muted" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
              {value}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border/70 pt-2">
              <Change value={change} inverse={inverse} points={points} />
              <span className="text-xs text-muted">{detail}</span>
            </div>
          </article>
        ),
      )}
    </section>
  );
}
