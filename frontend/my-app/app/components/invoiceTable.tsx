import { ArrowUpRight, MoreHorizontal } from "lucide-react";

export type Invoice = {
  id: string;
  client: string;
  initials: string;
  amount: string;
  dueDate: string;
  status: string;
  statusClass: string;
};

type InvoiceTableProps = {
  invoices: Invoice[];
  title: string;
  description: string;
  showViewAll?: boolean;
  className?: string;
};

function InvoiceTable({
  invoices,
  title,
  description,
  showViewAll = false,
  className = "",
}: InvoiceTableProps) {
  return (
    <section
      className={`${className} overflow-hidden rounded-sm border border-border bg-card`}
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          <p className="mt-1 text-xs text-muted">{description}</p>
        </div>
        {showViewAll && (
          <button className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary transition-colors cursor-pointer hover:text-primary/80">
            View all <ArrowUpRight size={14} />
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-170 table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[20%]" />
            <col className="w-[20%]" />
            <col className="w-[20%]" />
            <col className="w-[20%]" />
            <col className="w-[15%]" />
            <col className="w-[5%]" />
          </colgroup>
          <thead className="border-b border-border bg-white/2 text-[10px] font-bold uppercase tracking-wider text-muted">
            <tr>
              <th className="th">Invoice</th>
              <th className="th">Client</th>
              <th className="px-5 py-3 text-right text-[9px] font-unbounded">
                Amount
              </th>
              <th className="th">Due date</th>
              <th className="th">Status</th>
              <th className="px-3 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {invoices.map((invoice) => (
              <tr
                key={invoice.id}
                className="transition-colors cursor-pointer hover:bg-white/2.5"
              >
                <td className="px-5 py-4 font-mono text-xs font-medium text-[#c9a96e]">
                  {invoice.id}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#8b909f] text-[9px] font-bold text-white">
                      {invoice.initials}
                    </span>
                    <span className="truncate font-medium text-white">
                      {invoice.client}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-right font-medium text-white">
                  {invoice.amount}
                </td>
                <td className="px-5 py-4 text-xs text-muted">
                  {invoice.dueDate}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${invoice.statusClass}`}
                  >
                    {invoice.status}
                  </span>
                </td>
                <td className="px-3 py-4 text-center">
                  <button
                    className="rounded p-1 text-muted transition-colors cursor-pointer hover:bg-white/5 hover:text-white"
                    aria-label={`Actions for ${invoice.id}`}
                  >
                    <MoreHorizontal size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default InvoiceTable;
