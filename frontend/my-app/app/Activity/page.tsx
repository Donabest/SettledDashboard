"use client";

import {
  BellRing,
  CheckCircle2,
  CircleX,
  CreditCard,
  Eye,
  FilePlus2,
  KeyRound,
  Pencil,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Trash2,
  UserMinus,
  UserPlus,
  UserRound,
  WalletCards,
} from "lucide-react";
import { useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PageHeader from "../components/pageHeader";
import NavigationButton from "../components/navigationButtons";
import { useActivity } from "./useActivity";
import type { ActivityRecord, ActivityType } from "../services/activityApi";

const limit = 12;

const eventConfig = {
  USER_SIGNED_UP: {
    title: "Account created",
    icon: UserRound,
    color: "bg-teal-400/10 text-teal-300",
  },
  PASSWORD_CHANGED: {
    title: "Password changed",
    icon: KeyRound,
    color: "bg-amber-400/10 text-amber-300",
  },
  PASSWORD_RESET_COMPLETED: {
    title: "Password reset",
    icon: ShieldCheck,
    color: "bg-emerald-400/10 text-emerald-300",
  },
  CLIENT_CREATED: {
    title: "Client added",
    icon: UserPlus,
    color: "bg-violet-400/10 text-violet-300",
  },
  CLIENT_UPDATED: {
    title: "Client updated",
    icon: UserRound,
    color: "bg-fuchsia-400/10 text-fuchsia-300",
  },
  CLIENT_DELETED: {
    title: "Client deleted",
    icon: UserMinus,
    color: "bg-rose-400/10 text-rose-300",
  },
  INVOICE_CREATED: {
    title: "Invoice created",
    icon: FilePlus2,
    color: "bg-sky-400/10 text-sky-300",
  },
  INVOICE_UPDATED: {
    title: "Invoice updated",
    icon: Pencil,
    color: "bg-indigo-400/10 text-indigo-300",
  },
  INVOICE_DELETED: {
    title: "Invoice deleted",
    icon: Trash2,
    color: "bg-rose-400/10 text-rose-300",
  },
  INVOICE_SENT: {
    title: "Invoice sent",
    icon: Send,
    color: "bg-cyan-400/10 text-cyan-300",
  },
  INVOICE_VIEWED: {
    title: "Invoice viewed",
    icon: Eye,
    color: "bg-blue-400/10 text-blue-300",
  },
  PAYMENT_INITIALIZED: {
    title: "Payment started",
    icon: CreditCard,
    color: "bg-sky-400/10 text-sky-300",
  },
  PAYMENT_RECEIVED: {
    title: "Payment received",
    icon: WalletCards,
    color: "bg-primary/10 text-primary",
  },
  PAYMENT_FAILED: {
    title: "Payment failed",
    icon: CircleX,
    color: "bg-red-400/10 text-red-300",
  },
  PAYMENT_PAID: {
    title: "Invoice paid",
    icon: CheckCircle2,
    color: "bg-emerald-400/10 text-emerald-300",
  },
  INVOICE_REMINDER_SENT: {
    title: "Reminder sent",
    icon: BellRing,
    color: "bg-amber-400/10 text-amber-300",
  },
  SETTINGS_UPDATED: {
    title: "Settings updated",
    icon: Settings2,
    color: "bg-slate-400/10 text-slate-300",
  },
  USER_PROFILE_UPDATED: {
    title: "Profile updated",
    icon: UserRound,
    color: "bg-purple-400/10 text-purple-300",
  },
} satisfies Record<
  ActivityType,
  { title: string; icon: typeof UserRound; color: string }
>;

function formatActivityTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function ActivityItem({ activity }: { activity: ActivityRecord }) {
  const config = eventConfig[activity.type];
  const Icon = config.icon;
  const invoiceSlug =
    typeof activity.metadata?.invoiceSlug === "string"
      ? activity.metadata.invoiceSlug
      : null;
  const content = (
    <article className="flex gap-3 px-5 py-4 transition-colors hover:bg-white/2.5 sm:gap-4">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-sm ${config.color}`}
      >
        <Icon size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-white">{config.title}</p>
            <p className="mt-1 text-xs leading-5 text-muted">
              {activity.description}
            </p>
          </div>
          <time
            dateTime={activity.createdAt}
            className="shrink-0 text-[10px] text-muted"
          >
            {formatActivityTime(activity.createdAt)}
          </time>
        </div>
      </div>
    </article>
  );
  return invoiceSlug ? (
    <Link
      key={activity.id}
      href={`/Invoices/public/${encodeURIComponent(invoiceSlug)}`}
      className="block"
    >
      {content}
    </Link>
  ) : (
    <div key={activity.id}>{content}</div>
  );
}

function Page() {
  const searchParams = useSearchParams();
  const pathName = usePathname();
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const page = Number(searchParams.get("page") ?? 1);
  const search = searchParams.get("search") ?? "";
  const type = searchParams.get("type") ?? "";
  const date = searchParams.get("date") ?? "";
  const sort = searchParams.get("sort") ?? "NEWEST";
  const { activities, meta, stats, isLoading, isFetching, error } = useActivity(
    {
      page,
      limit,
      search,
      type: type as
        | "PAYMENT"
        | "INVOICE"
        | "REMINDER"
        | "CLIENT"
        | "ACCOUNT"
        | undefined,
      date: date as "TODAY" | "YESTERDAY" | "EARLIER" | undefined,
      sort: sort as "NEWEST" | "OLDEST",
    },
  );

  function updateParams(update: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    update(params);
    params.set("page", "1");
    router.replace(`${pathName}?${params.toString()}`, { scroll: false });
  }

  function setSearchFilter(value: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const term = value.trim().slice(0, 50);
      updateParams((params) =>
        term.length >= 2 ? params.set("search", term) : params.delete("search"),
      );
    }, 350);
  }

  return (
    <div className="dashboard-scrollbar min-w-0 flex-1 overflow-auto p-3 font-grotesk sm:p-4">
      <div className="mx-auto max-w-7xl py-3 sm:py-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <PageHeader
            title="Workspace history"
            currentPage="Activity"
            desc="Track payments, invoices, client updates, and account changes."
          />
          <div className="flex items-center gap-3 border border-border bg-card px-4 py-3">
            <span className="flex h-8 w-8 items-center justify-center bg-primary/10 text-primary">
              <BellRing size={16} />
            </span>
            <div>
              <p className="text-xs font-medium text-white">
                {stats?.todayCount ?? 0} updates today
              </p>
              <p className="text-[10px] text-muted">
                {stats?.paymentCount ?? 0} payment events recorded
              </p>
            </div>
          </div>
        </div>

        <section className="mt-7 rounded-sm border border-border bg-card p-3">
          <div className="flex flex-col gap-3 lg:flex-row">
            <label className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                key={search}
                defaultValue={search}
                onChange={(event) => setSearchFilter(event.target.value)}
                className="w-full rounded-sm border border-border bg-secondary py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted"
                placeholder="Search activity descriptions..."
                aria-label="Search activity"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <select
                value={type}
                onChange={(event) =>
                  updateParams((params) =>
                    event.target.value
                      ? params.set("type", event.target.value)
                      : params.delete("type"),
                  )
                }
                className="border border-border bg-secondary px-3 py-2 text-xs text-muted outline-none"
                aria-label="Filter activity type"
              >
                <option value="">All activity</option>
                <option value="PAYMENT">Payments</option>
                <option value="INVOICE">Invoices</option>
                <option value="REMINDER">Reminders</option>
                <option value="CLIENT">Clients</option>
                <option value="ACCOUNT">Account</option>
              </select>
              <select
                value={date}
                onChange={(event) =>
                  updateParams((params) =>
                    event.target.value
                      ? params.set("date", event.target.value)
                      : params.delete("date"),
                  )
                }
                className="border border-border bg-secondary px-3 py-2 text-xs text-muted outline-none"
                aria-label="Filter activity date"
              >
                <option value="">All time</option>
                <option value="TODAY">Today</option>
                <option value="YESTERDAY">Yesterday</option>
                <option value="EARLIER">Earlier</option>
              </select>
              <select
                value={sort}
                onChange={(event) =>
                  updateParams((params) =>
                    event.target.value === "NEWEST"
                      ? params.delete("sort")
                      : params.set("sort", event.target.value),
                  )
                }
                className="border border-border bg-secondary px-3 py-2 text-xs text-muted outline-none"
                aria-label="Sort activity"
              >
                <option value="NEWEST">Newest first</option>
                <option value="OLDEST">Oldest first</option>
              </select>
            </div>
          </div>
        </section>

        <section className="mt-5 overflow-hidden border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-medium text-white">
                Activity timeline
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {meta?.total ?? 0} events
              </p>
            </div>
            {isFetching && !isLoading && (
              <span className="text-[10px] text-muted">Updating…</span>
            )}
          </div>
          {isLoading ? (
            <p className="py-16 text-center text-sm text-muted">
              Loading activity…
            </p>
          ) : error ? (
            <p role="alert" className="py-16 text-center text-sm text-red-300">
              Couldn’t load activity. {error.message}
            </p>
          ) : activities.length ? (
            <div className="divide-y divide-border/70">
              {activities.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))}
            </div>
          ) : (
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

        {!error && (
          <NavigationButton
            meta={meta}
            page={page}
            showViewAll={false}
            isFetching={isFetching}
            path="activity events"
          />
        )}
      </div>
    </div>
  );
}

export default Page;
