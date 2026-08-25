import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "../lib/utils";

const billingSummary = [
  {
    title: "Total Billed",
    value: "$47,425.50",
    invoices: "All invoices",
    trend: "+12.4%",
    negative: false,
  },
  {
    title: "Collected",
    value: "$32,840.00",
    invoices: "3 invoices to collect",
    trend: "+8.2%",
    negative: false,
  },
  {
    title: "Awaiting",
    value: "$9,700.00",
    invoices: "3 invoices awaiting",
    trend: "+4.6%",
    negative: false,
  },
  {
    title: "Overdue",
    value: "$4,885.50",
    invoices: "3 invoices overdue",
    trend: "-2.1%",
    negative: true,
  },
];

function Stat() {
  return (
    <div className=" flex grid-cols-1 gap-4 pt-10 sm:grid-cols-2 xl:grid-cols-4">
      {billingSummary.map((summary) => {
        const TrendIcon = summary.negative ? ArrowDownRight : ArrowUpRight;

        return (
          <article
            key={summary.title}
            className={cn(
              "space-y-1 px-6 py-3 border border-border/50  transition-all duration-200  hover:shadow-2xl hover:shadow-black/20",
            )}
          >
            <div className="flex justify-between items-center gap-6 font-unbounded pb-1">
              <p className="text-[10px] font-bold uppercase text-muted">
                {summary.title}:
              </p>
              <h4 className="text-xs font-bold tracking-wide ">
                {summary.value}
              </h4>
            </div>

            <div className=" flex justify-between items-center gap-4 pt-1.5  border-t border-border/70 ">
              <p className="text-xs text-muted ">{summary.invoices}</p>
              <span
                className={`flex items-center justify-center gap-0.5 text-xs font-semibold ${
                  summary.negative ? "text-red-400" : "text-primary"
                }`}
              >
                <TrendIcon size={12} />
                {summary.trend}
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default Stat;
