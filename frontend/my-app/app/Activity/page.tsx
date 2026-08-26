"use client";

import {
  BellRing,
  CheckCircle2,
  FileText,
  Search,
  Send,
  Users,
  WalletCards,
} from "lucide-react";
import { useMemo, useState } from "react";
import { activityEvents } from "../data/activity";
import PageHeader from "../components/pageHeader";

const eventConfig = {
  payment: { icon: WalletCards, className: "bg-primary/10 text-primary" },
  invoice: { icon: FileText, className: "bg-sky-400/10 text-sky-400" },
  reminder: { icon: Send, className: "bg-amber-400/10 text-amber-400" },
  client: { icon: Users, className: "bg-violet-400/10 text-violet-400" },
};

function Page() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All activity");
  const [date, setDate] = useState("All time");

  const visibleEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return activityEvents.filter((event) => {
      const matchesQuery = [event.title, event.description, event.person].some(
        (value) => value.toLowerCase().includes(normalizedQuery),
      );
      const matchesType = type === "All activity" || event.type === type;
      const matchesDate = date === "All time" || event.dateGroup === date;
      return matchesQuery && matchesType && matchesDate;
    });
  }, [date, query, type]);

  const todayCount = activityEvents.filter(
    (event) => event.dateGroup === "Today",
  ).length;
  const paymentCount = activityEvents.filter(
    (event) => event.type === "payment",
  ).length;

  return (
    <div className="dashboard-scrollbar flex-1 overflow-auto p-4 font-grotesk">
      <div className="mx-auto max-w-7xl py-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <PageHeader
            title="Workspace history"
            currentPage="Activity"
            desc="Track payments, invoices, and client updates in one timeline."
          />
          <div className="flex items-center gap-3 rounded-sm border border-border bg-card px-4 py-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <BellRing size={16} />
            </span>
            <div>
              <p className="text-xs font-medium text-white">
                {todayCount} updates today
              </p>
              <p className="text-[10px] text-muted">
                {paymentCount} payments recorded
              </p>
            </div>
          </div>
        </div>

        <section className="mt-7 rounded-sm border border-border bg-card p-3">
          <div className="flex flex-col gap-3 md:flex-row">
            <label className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-sm border border-border bg-secondary py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted"
                placeholder="Search activity, client, or invoice..."
                aria-label="Search activity"
              />
            </label>
            <div className="flex gap-2">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="rounded-sm border border-border bg-secondary px-3 py-2 text-xs text-muted outline-none"
              >
                <option>All activity</option>
                <option value="payment">Payments</option>
                <option value="invoice">Invoices</option>
                <option value="reminder">Reminders</option>
                <option value="client">Clients</option>
              </select>
              <select
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-sm border border-border bg-secondary px-3 py-2 text-xs text-muted outline-none"
              >
                <option>All time</option>
                <option>Today</option>
                <option>Yesterday</option>
                <option>Earlier</option>
              </select>
            </div>
          </div>
        </section>

        <section className="mt-5 overflow-hidden rounded-sm border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-medium text-white">All activity</h2>
              <p className="mt-0.5 text-xs text-muted">
                {visibleEvents.length} event
                {visibleEvents.length === 1 ? "" : "s"} shown
              </p>
            </div>
          </div>
          <div className="divide-y divide-border/70">
            {visibleEvents.map((event) => {
              const config = eventConfig[event.type];
              const Icon = config.icon;
              return (
                <article
                  key={event.id}
                  className="flex gap-3 px-5 py-4 transition-colors hover:bg-white/2.5 sm:gap-4"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-sm ${config.className}`}
                  >
                    <Icon size={17} />
                  </span>
                  <span
                    className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white sm:flex ${event.avatarClass}`}
                  >
                    {event.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-white">
                          {event.title}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-muted">
                          {event.description}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] text-muted">
                        {event.time}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {!visibleEvents.length && (
            <div className="py-16 text-center">
              <CheckCircle2 size={24} className="mx-auto text-primary" />
              <p className="mt-3 text-sm font-medium text-white">
                No activity found
              </p>
              <p className="mt-1 text-xs text-muted">
                Try changing your search or filters.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Page;
