import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReportData } from "../services/reportApi";
import { avatarColor } from "../utils/avatarColorPalette";
import { formatMoney, initials } from "../utils/format";

export function TopClientsTable({ report }: { report: ReportData }) {
  return (
    <section className="mt-6 overflow-hidden border border-border bg-card">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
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
      <div className="overflow-x-auto">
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
