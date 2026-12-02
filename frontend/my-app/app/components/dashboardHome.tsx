"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import Button from "./button";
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
    <div className="dashboard-scrollbar mx-auto mt-6 max-w-7xl flex-1 overflow-auto p-4 font-grotesk">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm italic text-muted">{date}</span>
          <p className="text-3xl">{greeting}, {firstName}</p>
        </div>
        <Link href="/Invoices/new"><Button>New Invoice</Button></Link>
      </div>
      {error && <p role="alert" className="mt-5 border border-rose-400/30 px-4 py-3 text-sm text-rose-200">Dashboard report could not be loaded: {error.message}</p>}
      <Stat report={report} isLoading={isLoading} />
      <DashboardOverviewInsights report={report} isLoading={isLoading} />
      <RecentInvoices />
    </div>
  );
}
