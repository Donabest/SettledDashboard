"use client";
import RevenueOverview from "./revenueOverview";
import RecentActivity from "./recentActivity";
import StatusBreakdown from "./statusBreakdown";

function DashboardOverviewInsights() {
  return (
    <section className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(290px,0.85fr)]">
      <RevenueOverview />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
        <StatusBreakdown />
        <RecentActivity />
      </div>
    </section>
  );
}

export default DashboardOverviewInsights;
