"use client";

import { CalendarDays, Download, RotateCcw } from "lucide-react";
import { useState } from "react";
import PageHeader from "../components/pageHeader";
import type { ReportRange } from "../services/reportApi";
import { CollectionHealth } from "./collectionHealth";
import { exportReportCsv } from "./exportReportCsv";
import { ReportKpiCards } from "./reportKpiCards";
import { ReportRevenueChart } from "./reportRevenueChart";
import { TopClientsTable } from "./topClientsTable";
import { useReport } from "./useReport";

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

export default function ReportsPage() {
  const [range, setRange] = useState<ReportRange>({});
  const { report, isLoading, error } = useReport(range);

  return (
    <div className="dashboard-scrollbar min-w-0 flex-1 overflow-auto p-3 font-grotesk sm:p-4">
      <div className="mx-auto max-w-7xl py-3 sm:py-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <PageHeader
            title="Analytics"
            currentPage="Reports"
            desc="See how your business is performing at a glance."
          />
          <div className="flex w-full flex-wrap items-end gap-2 sm:w-auto sm:justify-end">
            <form
              key={`${report?.period.startDate ?? ""}-${report?.period.endDate ?? ""}`}
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                setRange({
                  startDate: String(form.get("startDate") ?? "") || undefined,
                  endDate: String(form.get("endDate") ?? "") || undefined,
                });
              }}
              className="grid w-full grid-cols-2 items-end gap-2 sm:flex sm:w-auto sm:flex-wrap"
            >
              <label className="min-w-0 grid gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                From
                <span className="flex h-9 min-w-0 items-center gap-2 border border-border bg-card px-2.5">
                  <CalendarDays size={14} className="hidden shrink-0 text-muted sm:block" />
                  <input
                    name="startDate"
                    type="date"
                    defaultValue={report?.period.startDate.slice(0, 10)}
                    className="w-full min-w-0 bg-transparent text-xs text-white outline-none scheme-dark sm:w-30"
                  />
                </span>
              </label>
              <label className="min-w-0 grid gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                To
                <span className="flex h-9 min-w-0 items-center gap-2 border border-border bg-card px-2.5">
                  <CalendarDays size={14} className="hidden shrink-0 text-muted sm:block" />
                  <input
                    name="endDate"
                    type="date"
                    defaultValue={report?.period.endDate.slice(0, 10)}
                    className="w-full min-w-0 bg-transparent text-xs text-white outline-none scheme-dark sm:w-30"
                  />
                </span>
              </label>
              <button
                type="submit"
                className="col-span-2 h-9 justify-self-start border border-border px-3 text-xs font-medium text-white transition-colors hover:bg-white/5 sm:col-span-1"
              >
                Apply
              </button>
            </form>
            {Object.keys(range).length > 0 && (
              <button
                onClick={() => setRange({})}
                className="inline-flex h-9 items-center gap-1.5 border border-border px-2.5 text-xs text-muted hover:text-white"
                aria-label="Reset report range"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            )}
            <button
              onClick={() => report && exportReportCsv(report)}
              disabled={!report || isLoading}
              className="inline-flex h-9 items-center gap-2 bg-primary px-3 text-xs font-semibold text-secondary transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={14} />
              Export CSV
            </button>
          </div>
        </div>

        {report && (
          <p className="mt-3 text-xs text-muted">
            Showing {dateLabel(report.period.startDate)} –{" "}
            {dateLabel(report.period.endDate)}
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 border border-rose-400/30 bg-rose-400/5 px-4 py-3 text-sm text-rose-200"
          >
            Couldn’t load report data. {error.message}
          </div>
        )}

        {isLoading && !report ? (
          <div className="mt-7 space-y-4" aria-label="Loading report">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-32 animate-pulse border border-border bg-card"
                />
              ))}
            </div>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
              <div className="h-104 animate-pulse border border-border bg-card" />
              <div className="h-104 animate-pulse border border-border bg-card" />
            </div>
          </div>
        ) : report ? (
          <div
            className={
              isLoading ? "opacity-60 transition-opacity" : "transition-opacity"
            }
          >
            <ReportKpiCards report={report} />
            <section className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
              <ReportRevenueChart report={report} />
              <CollectionHealth report={report} />
            </section>
            <TopClientsTable report={report} />
          </div>
        ) : !error ? (
          <div className="mt-8 border border-border px-5 py-10 text-center text-sm text-muted">
            Loading report data…
          </div>
        ) : null}
      </div>
    </div>
  );
}
