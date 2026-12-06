import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReportData } from "../services/reportApi";
import { avatarColor } from "../utils/avatarColorPalette";
import { formatMoney, initials } from "../utils/format";

export function TopClientsTable({ report }: { report: ReportData }) {
  return (
    <section className="mt-6 overflow-hidden border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-3 py-4 sm:gap-4 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-white">Top clients</h2>
          <p className="mt-1 text-xs text-muted">
            Ranked by successful payments received in this period.
          </p>
        </div>
        <Link
          href="/Clients"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View clients <ArrowUpRight size={13} />
        </Link>
      </div>
      <div className="space-y-2 p-2 md:hidden">
        {report.topClients.length > 0 ? (
          report.topClients.map((client) => (
            <article key={client.id} className="border border-border p-3">
              <div className="flex min-w-0 items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ring-1 ${avatarColor(client.id)}`}
                  >
                    {initials(client.name)}
                  </span>
                  <span className="truncate text-sm font-medium text-white">
                    {client.name}
                  </span>
                </div>
                <span className="shrink-0 text-xs text-muted">
                  {client.share.toFixed(1)}%
                </span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-3 text-xs">
                <div>
                  <p className="text-[9px] font-medium uppercase tracking-wide text-muted">
                    Invoices
                  </p>
                  <p className="mt-0.5 text-white/85">{client.invoiceCount}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-medium uppercase tracking-wide text-muted">
                    Collected
                  </p>
                  <p className="mt-0.5 font-medium text-white">
                    {formatMoney(client.paid, report.currency)}
                  </p>
                </div>
              </div>
            </article>
          ))
        ) : (
          <p className="px-3 py-8 text-center text-sm text-muted">
            No successful payments from clients in this period.
          </p>
        )}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-white/2 text-[10px] font-bold uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3">Client</th>
              <th className="px-5 py-3">Invoices</th>
              <th className="px-5 py-3 text-right">Collected</th>
              <th className="px-5 py-3 text-right">Share</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {report.topClients.map((client) => (
              <tr
                key={client.id}
                className="transition-colors hover:bg-white/2.5"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-[9px] font-bold ring-1 ${avatarColor(client.id)}`}
                    >
                      {initials(client.name)}
                    </span>
                    <span className="font-medium text-white">
                      {client.name}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-xs text-muted">
                  {client.invoiceCount}
                </td>
                <td className="px-5 py-3.5 text-right font-medium text-white">
                  {formatMoney(client.paid, report.currency)}
                </td>
                <td className="px-5 py-3.5 text-right text-xs text-muted">
                  {client.share.toFixed(1)}%
                </td>
              </tr>
            ))}
            {report.topClients.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-5 py-10 text-center text-sm text-muted"
                >
                  No successful payments from clients in this period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
