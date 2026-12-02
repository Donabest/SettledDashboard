import { formatMoney } from "../utils/format";
import type { ReportData } from "../services/reportApi";

export function CollectionHealth({ report }: { report: ReportData }) {
  const total =
    report.collectionHealth.collected +
    report.collectionHealth.outstanding +
    report.collectionHealth.overdue;
  const collectedPercent = total
    ? (report.collectionHealth.collected / total) * 100
    : 0;
  const pendingPercent = total
    ? (report.collectionHealth.outstanding / total) * 100
    : 0;
  const rows = [
    {
      label: "Collected",
      value: report.collectionHealth.collected,
      color: "bg-primary",
    },
    {
      label: "Pending",
      value: report.collectionHealth.outstanding,
      color: "bg-[#8b909f]",
    },
    {
      label: "Overdue",
      value: report.collectionHealth.overdue,
      color: "bg-amber-400",
    },
  ];
  return (
    <article className="border border-border bg-card p-5">
      <p className="font-unbounded text-[10px] font-bold uppercase tracking-wide text-muted">
        Collection health
      </p>
      <p className="mt-2 text-xs text-muted">
        Invoices created in the selected period
      </p>
      <div className="mt-8 flex justify-center">
        <div
          className="flex h-40 w-40 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(#00c853 0 ${collectedPercent}%, #8b909f ${collectedPercent}% ${collectedPercent + pendingPercent}%, #fbbf24 ${collectedPercent + pendingPercent}% 100%)`,
          }}
        >
          <div className="flex h-31 w-31 flex-col items-center justify-center rounded-full bg-card">
            <span className="text-3xl font-semibold text-white">
              {report.collectionHealth.rate.toFixed(0)}%
            </span>
            <span className="mt-1 text-[10px] uppercase tracking-wider text-muted">
              Collected
            </span>
          </div>
        </div>
      </div>
      <div className="mt-7 space-y-3 border-t border-border pt-4">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between text-xs"
          >
            <span className="flex items-center gap-2 text-muted">
              <i className={`h-2 w-2 rounded-full ${row.color}`} />
              {row.label}
            </span>
            <span className="font-medium text-white">
              {formatMoney(row.value, report.currency)}
            </span>
          </div>
        ))}
      </div>
    </article>
  );
}
