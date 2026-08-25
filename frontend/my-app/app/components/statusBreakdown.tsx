import { invoiceStatus } from "../data/dashboard";

function StatusBreakdown() {
  return (
    <article className="rounded-sm border border-border bg-card p-5">
      <p className="font-unbounded text-[10px] font-bold uppercase text-muted">
        Status breakdown
      </p>
      <div className="mt-5 space-y-4">
        {invoiceStatus.map((status) => (
          <div key={status.label}>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-muted">
                <i className={`h-2 w-2 rounded-full ${status.color}`} />
                {status.label}
              </span>
              <span className="font-medium text-white">{status.amount}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
              <div
                className={`${status.color} h-full rounded-full`}
                style={{ width: `${(status.count / 35) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

export default StatusBreakdown;
