"use client";

import { ArrowUpRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import PageHeader from "../components/pageHeader";
import PaymentTable from "../components/paymentTable";
import { payments, paymentStats } from "../data/payments";

function Page() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [date, setDate] = useState("All dates");
  const filteredPayments = useMemo(
    () =>
      payments.filter((payment) => {
        const matchesQuery = [
          payment.id,
          payment.client,
          payment.invoice,
          payment.method,
        ].some((value) =>
          value.toLowerCase().includes(query.trim().toLowerCase()),
        );
        const matchesStatus =
          status === "All statuses" || payment.status === status;
        const matchesDate = date === "All dates" || payment.dateGroup === date;
        return matchesQuery && matchesStatus && matchesDate;
      }),
    [query, status, date],
  );

  return (
    <div className="dashboard-scrollbar flex-1 overflow-auto p-4 font-grotesk">
      <div className="mx-auto max-w-7xl py-6">
        <PageHeader
          title="Transactions"
          currentPage="Payments"
          desc="Monitor every incoming payment and its processing status."
          btnName="Record Payment"
        />
        <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {paymentStats.map((stat) => (
            <article
              key={stat.label}
              className="space-y-1 border border-border/50 px-6 py-3 transition-all duration-200 hover:shadow-2xl hover:shadow-black/20"
            >
              <div className="flex items-center justify-between gap-4 border-b border-border/70 pb-2 font-unbounded">
                <p className="text-[10px] font-bold uppercase text-muted">
                  {stat.label}
                </p>
                <h2 className="text-xs font-bold tracking-wide text-white">
                  {stat.value}
                </h2>
              </div>
              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-xs text-muted">{stat.detail}</p>
                <span
                  className={`flex shrink-0 items-center gap-0.5 text-xs font-semibold ${stat.tone}`}
                >
                  <ArrowUpRight size={12} />
                  {stat.trend}
                </span>
              </div>
            </article>
          ))}
        </section>
        <section className="mt-6 rounded-sm border border-border bg-card p-3">
          <div className="flex flex-col gap-3 md:flex-row">
            <label className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="w-full rounded-sm border border-border bg-secondary py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted "
                placeholder="Search payment, client, or invoice..."
              />
            </label>
            <div className="flex gap-2">
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="rounded-sm border border-border bg-secondary px-3 py-2 text-xs text-muted outline-none "
              >
                <option>All statuses</option>
                <option>Completed</option>
                <option>Pending</option>
                <option>Failed</option>
              </select>
              <select
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="rounded-sm border border-border bg-secondary px-3 py-2 text-xs text-muted outline-none "
              >
                <option>All dates</option>
                <option>This month</option>
                <option>Last month</option>
              </select>
            </div>
          </div>
        </section>
        <PaymentTable payments={filteredPayments} />
        {!filteredPayments.length && (
          <p className="mt-4 rounded-sm border border-dashed border-border py-12 text-center text-sm text-muted">
            No payments match your filters.
          </p>
        )}
      </div>
    </div>
  );
}

export default Page;
