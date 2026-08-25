import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  TooltipContentProps,
  TooltipValueType,
  XAxis,
  YAxis,
} from "recharts";
import { MoreHorizontal } from "lucide-react";
import { revenueData } from "../data/dashboard";

function ChartTooltip({
  active,
  payload,
  label,
}: TooltipContentProps<TooltipValueType, string | number>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-4 py-3 shadow-2xl">
      <div className="text-xs font-mono text-muted-foreground mb-2">
        {label}
      </div>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-sm">
          <span
            className="size-2 rounded-full"
            style={{ background: p.color }}
          />
          <span className="text-muted-foreground capitalize">{p.name}:</span>
          <span className="font-mono text-foreground">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

function RevenueOverview() {
  return (
    <article className="min-w-0 rounded-sm border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-unbounded text-[10px] font-bold uppercase text-muted">
            Revenue overview
          </p>
          <p className="mt-2 text-sm text-muted">Mar – Aug 2026</p>
        </div>
        <button
          className="rounded-md p-1 text-muted transition-colors hover:bg-white/5 hover:text-white"
          aria-label="More revenue options"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>

      <div className="my-5 flex items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-2">
          <i className="h-2 w-2 rounded-full bg-[#c9a96e]" />
          Paid
        </span>
        <span className="flex items-center gap-2">
          <i className="h-2 w-2 rounded-full bg-[#8b909f]" />
          Pending
        </span>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart
          data={revenueData}
          margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient key="gp" id="dGP" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#c9a96e" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#c9a96e" stopOpacity={0} />
            </linearGradient>
            <linearGradient key="gpd" id="dGPd" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b909f" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#8b909f" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: "#8b909f", fontSize: 11, fontFamily: "DM Mono" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#8b909f", fontSize: 10, fontFamily: "DM Mono" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip content={(prop) => <ChartTooltip {...prop} />} />
          <Area
            key="ap"
            type="monotone"
            dataKey="pending"
            stroke="#8b909f"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            fill="url(#dGPd)"
          />
          <Area
            key="ap2"
            type="monotone"
            dataKey="paid"
            stroke="#c9a96e"
            strokeWidth={2}
            fill="url(#dGP)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </article>
  );
}

export default RevenueOverview;
