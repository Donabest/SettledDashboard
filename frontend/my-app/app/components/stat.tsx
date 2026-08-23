import {
  ArrowDownRight,
  ArrowUpRight,
  BadgeDollarSign,
  CheckCircle2,
  CircleAlert,
  Clock3,
} from "lucide-react";
import { cn } from "../lib/utils";

const billingSummary = [
  {
    title: "Total Billed",
    value: "$47,425.50",
    invoices: "All invoices",
    trend: "+12.4%",
    icon: BadgeDollarSign,
    iconClass: "bg-primary/10 text-primary",
    accentClass: "bg-primary",
    negative: false,
  },
  {
    title: "Collected",
    value: "$32,840.00",
    invoices: "3 invoices to collect",
    trend: "+8.2%",
    icon: CheckCircle2,
    iconClass: "bg-sky-400/10 text-sky-400",
    accentClass: "bg-sky-400",
    negative: false,
    collected: "bg-sky-400/10 text-sky-400",
  },
  {
    title: "Awaiting",
    value: "$9,700.00",
    invoices: "3 invoices awaiting",
    trend: "+4.6%",
    icon: Clock3,
    iconClass: "bg-amber-400/10 text-amber-400",
    accentClass: "bg-amber-400",
    negative: false,
  },
  {
    title: "Overdue",
    value: "$4,885.50",
    invoices: "3 invoices overdue",
    trend: "-2.1%",
    icon: CircleAlert,
    iconClass: "bg-red-500/10 text-red-400",
    accentClass: "bg-red-500",
    negative: true,
  },
];

function Stat() {
  return (
    <div className="grid grid-cols-1 gap-4 pt-10 sm:grid-cols-2 xl:grid-cols-4">
      {billingSummary.map((summary) => {
        const Icon = summary.icon;
        const TrendIcon = summary.negative ? ArrowDownRight : ArrowUpRight;

        return (
          <article
            key={summary.title}
            className={cn(
              "rounded-xl border border-border/50  p-7 transition-all duration-200  hover:shadow-2xl hover:shadow-black/20",
              summary.collected ? summary.collected : "bg-card/60",
              summary.negative ? "bg-red-200/10 text-red-600" : "",
            )}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-unbounded text-muted">
                  {summary.title}
                </p>
                <h4 className="mt-3 text-2xl font-mono font-bold tracking-tighter ">
                  {summary.value}
                </h4>
              </div>
              <div className={`rounded-lg p-2.5 ${summary.iconClass}`}>
                <Icon size={16} />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-3">
              <p className="text-xs text-muted italic">{summary.invoices}</p>
              <span
                className={`flex items-center gap-0.5 text-xs font-semibold ${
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
