"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Plus } from "lucide-react";
import DashboardOverviewInsights from "./dashboardOverviewInsights";
import RecentInvoices from "./recentInvoices";
import Stat from "./stat";
import { useReport } from "../Reports/useReport";
import { useUser } from "../services/useUser";
import { getAuthSession, subscribeToAuth } from "../services/authSessions";

export default function DashboardHome({
  date,
  greeting,
}: {
  date: string;
  greeting: string;
}) {
  const token = useSyncExternalStore<string | null | undefined>(
    subscribeToAuth,
    () => getAuthSession() ?? null,
    () => undefined,
  );
  const { getUser } = useUser(token);
  const { report, isLoading, error } = useReport();
  const firstName = getUser?.name?.trim().split(/\s+/)[0] || "there";

  return (
    <div className="dashboard-scrollbar min-w-0 flex-1 overflow-auto px-3 py-4 font-grotesk sm:px-4 sm:py-6 lg:px-5">
      <header className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs text-muted sm:text-sm">{date}</p>
          <h1 className="mt-2 wrap-break-word text-2xl font-semibold leading-tight text-white sm:text-3xl">
            {greeting}, <span className="text-white/80">{firstName}</span>
          </h1>
          <p className="mt-2 text-sm text-muted">
            Here&apos;s an overview of your invoicing activity.
          </p>
        </div>
        <Link
          href="/Invoices/new"
          className="inline-flex w-fit shrink-0 items-center justify-center gap-2 bg-primary px-4 py-2.5 text-sm font-semibold text-secondary transition-colors hover:bg-primary/85"
        >
          <Plus size={16} />
          New invoice
        </Link>
      </header>
      {error && (
        <p
          role="alert"
          className="mt-5 border border-rose-400/30 px-4 py-3 text-sm text-rose-200"
        >
          Dashboard report could not be loaded: {error.message}
        </p>
      )}
      <Stat report={report} isLoading={isLoading} />
      <DashboardOverviewInsights report={report} isLoading={isLoading} />
      <RecentInvoices />
    </div>
  );
}
