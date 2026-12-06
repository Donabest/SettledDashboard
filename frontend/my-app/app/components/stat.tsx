import { FileText, HandCoins, Hourglass, TriangleAlert } from "lucide-react";
import { formatMoney } from "../utils/format";
import type { ReportData } from "../services/reportApi";

export default function Stat({
  report,
  isLoading,
}: {
  report?: ReportData;
  isLoading: boolean;
}) {
  if (isLoading && !report) {
    return (
      <div className="grid grid-cols-2 gap-3 pt-6 sm:gap-4 sm:pt-8 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-25 animate-pulse border border-border/50 bg-card"
          />
        ))}
      </div>
    );
  }

  if (!report) {
    return (
      <p
        role="alert"
        className="mt-8 border border-rose-400/30 px-4 py-3 text-sm text-rose-200"
      >
        Dashboard totals could not be loaded.
      </p>
    );
  }

  const collected = report.collectionHealth.collected;
  const outstanding = report.collectionHealth.outstanding;
  const overdue = report.collectionHealth.overdue;
  const totalBilled = collected + outstanding + overdue;
  const awaitingCount = Math.max(
    0,
    report.invoiceCounts.outstanding - report.invoiceCounts.overdue,
  );

  const cards = [
    {
      title: "Total billed",
      value: totalBilled,
      detail: `${report.invoiceCounts.total} invoices issued`,
      icon: FileText,
    },
    {
      title: "Collected",
      value: collected,
      detail: "Payments applied to this year's invoices",
      icon: HandCoins,
    },
    {
      title: "Awaiting",
      value: outstanding,
      detail: `${awaitingCount} invoices awaiting payment`,
      icon: Hourglass,
    },
    {
      title: "Overdue",
      value: overdue,
      detail: `${report.invoiceCounts.overdue} overdue invoices`,
      icon: TriangleAlert,
    },
  ];

  return (
    <section
      className="grid grid-cols-2 gap-3 pt-6 sm:gap-4 sm:pt-8 xl:grid-cols-4"
      aria-label="Invoice summary"
    >
      {cards.map(({ title, value, detail, icon: Icon }) => (
        <article
          key={title}
          className="space-y-1 border border-border/50 px-3 py-3 transition-colors hover:bg-white/2 sm:px-5 sm:py-4"
        >
          <div className="flex items-center justify-between gap-3 pb-1">
            <p className="font-unbounded text-[10px] font-bold uppercase text-muted">
              {title}
            </p>
            <Icon size={15} className="text-muted" />
          </div>
          <h4 className="break-words text-xs font-semibold leading-tight tracking-tight text-white sm:text-lg xl:text-xl">
            {formatMoney(value, report.currency)}
          </h4>
          <div className="border-t border-border/70 pt-2 text-[10px] text-muted sm:text-xs">
            {detail}
          </div>
        </article>
      ))}
    </section>
  );
}
