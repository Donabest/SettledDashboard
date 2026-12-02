import { formatMoney } from "../utils/format";
import type { ReportData } from "../services/reportApi";

function StatusBreakdown({
  report,
  isLoading,
}: {
  report?: ReportData;
  isLoading: boolean;
}) {
  if (isLoading && !report) {
    return <div className="h-55 animate-pulse border border-border bg-card" />;
  }
  if (!report) {
    return (
      <article className="border border-border bg-card p-5 text-sm text-muted">
        Status totals are unavailable.
      </article>
    );
  }

  const total = report.invoiceCounts.total;
  const rows = [
    {
      label: "Collected",
      count: report.invoiceCounts.paid,
      amount: report.collectionHealth.collected,
      color: "bg-primary",
    },
    {
      label: "Awaiting",
      count: Math.max(
        0,
        report.invoiceCounts.outstanding - report.invoiceCounts.overdue,
      ),
      amount: report.collectionHealth.outstanding,
      color: "bg-[#8b909f]",
    },
    {
      label: "Overdue",
      count: report.invoiceCounts.overdue,
      amount: report.collectionHealth.overdue,
      color: "bg-amber-400",
    },
  ];

  return (
    <article className="border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-unbounded text-[10px] font-bold uppercase tracking-wide text-muted">
          Status breakdown
        </p>
        <span className="text-[10px] text-muted">{total} invoices</span>
      </div>
      <div className="mt-5 space-y-4">
        {rows.map((row) => (
          <div key={row.label}>
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="flex items-center gap-2 text-muted">
                <i className={`h-2 w-2 rounded-full ${row.color}`} />
                {row.label}
                <span className="text-muted/70">({row.count})</span>
              </span>
              <span className="font-medium text-white">
                {formatMoney(row.amount, report.currency)}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
              <div
                className={`${row.color} h-full rounded-full`}
                style={{ width: `${total ? (row.count / total) * 100 : 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

export default StatusBreakdown;
