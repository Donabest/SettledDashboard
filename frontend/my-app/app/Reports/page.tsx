"use client";

import { ArrowUpRight, CalendarDays, Download } from "lucide-react";
import RevenueOverview from "../components/revenueOverview";
import { reportStats, topClients } from "../data/reports";

function Page() {
  return (
    <div className="dashboard-scrollbar flex-1 overflow-auto p-4 font-grotesk">
      <div className="mx-auto max-w-7xl py-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-unbounded text-[10px] font-bold uppercase tracking-wider text-sky-400">
              Analytics
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Reports</h1>
            <p className="mt-2 text-sm text-muted">
              See how your business is performing at a glance.
            </p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 rounded-sm border border-border px-3 py-2 text-xs text-muted transition-colors hover:bg-white/5 hover:text-white">
              <CalendarDays size={15} />
              Mar – Aug 2026
            </button>
            <button className="flex items-center gap-2 rounded-sm bg-sky-400 px-3 py-2 text-xs font-semibold text-secondary transition-colors hover:bg-sky-300">
              <Download size={15} />
              Export
            </button>
          </div>
        </div>

        <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {reportStats.map((stat) => (
            <article
              key={stat.label}
              className="border border-border/50 px-5 py-4 transition-shadow hover:shadow-2xl hover:shadow-black/20"
            >
              <p className="font-unbounded text-[10px] font-bold uppercase text-muted">
                {stat.label}
              </p>
              <p className="mt-3 text-2xl font-semibold text-white">
                {stat.value}
              </p>
              <div className="mt-3 flex items-center gap-1.5 border-t border-border/70 pt-2 text-xs">
                <span
                  className={`flex items-center font-semibold ${stat.warning ? "text-amber-400" : "text-primary"}`}
                >
                  {!stat.warning && <ArrowUpRight size={13} />}
                  {stat.change}
                </span>
                <span className="text-muted">{stat.detail}</span>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
          <RevenueOverview />
          <article className="rounded-sm border border-border bg-card p-5">
            <p className="font-unbounded text-[10px] font-bold uppercase text-muted">
              Collection health
            </p>
            <div className="mt-7 flex justify-center">
              <div className="flex h-40 w-40 items-center justify-center rounded-full border-14 border-primary border-r-amber-400 border-b-amber-400">
                <div className="text-center">
                  <p className="text-3xl font-semibold text-white">85%</p>
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-muted">
                    Collected
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-7 space-y-3 border-t border-border pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-muted">
                  <i className="h-2 w-2 rounded-full bg-primary" />
                  Paid
                </span>
                <span className="font-medium text-white">$32,840</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-muted">
                  <i className="h-2 w-2 rounded-full bg-amber-400" />
                  Pending
                </span>
                <span className="font-medium text-white">$9,700</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-muted">
                  <i className="h-2 w-2 rounded-full bg-red-500" />
                  Overdue
                </span>
                <span className="font-medium text-white">$4,885</span>
              </div>
            </div>
          </article>
        </section>

        <section className="mt-6 overflow-hidden rounded-sm border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Top clients</h2>
              <p className="mt-1 text-xs text-muted">
                Clients generating the most revenue this period.
              </p>
            </div>
            <button className="text-xs font-medium text-sky-400 hover:underline">
              View clients
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-150 text-left text-sm">
              <thead className="bg-white/2 text-[10px] font-bold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 font-inherit">Client</th>
                  <th className="px-5 py-3 font-inherit">Invoices</th>
                  <th className="px-5 py-3 text-right font-inherit">Revenue</th>
                  <th className="px-5 py-3 text-right font-inherit">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {topClients.map((client) => (
                  <tr
                    key={client.name}
                    className="transition-colors hover:bg-white/2.5"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-[9px] font-bold text-white ${client.color}`}
                        >
                          {client.initials}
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
                      {client.paid}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-sky-400">
                      {client.share}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Page;
