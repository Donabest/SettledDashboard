"use client";

import type { ReportData } from "../services/reportApi";
import RevenueOverview from "./revenueOverview";
import RecentActivity from "./recentActivity";
import StatusBreakdown from "./statusBreakdown";

function DashboardOverviewInsights({
  report,
  isLoading,
}: {
  report?: ReportData;
  isLoading: boolean;
}) {
  return (
    <section className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(290px,0.85fr)]">
      <RevenueOverview report={report} isLoading={isLoading} />
      <div className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-1">
        <StatusBreakdown report={report} isLoading={isLoading} />
        <RecentActivity />
      </div>
    </section>
  );
}

export default DashboardOverviewInsights;
