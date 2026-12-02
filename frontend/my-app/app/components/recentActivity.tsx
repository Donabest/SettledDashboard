"use client";

import Link from "next/link";
import { Activity, CreditCard, FileText, Users } from "lucide-react";
import { useActivity } from "../Activity/useActivity";

function activityDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function activityStyle(type: string) {
  if (type.startsWith("PAYMENT"))
    return { Icon: CreditCard, color: "bg-emerald-400/10 text-emerald-300" };
  if (type.startsWith("INVOICE"))
    return { Icon: FileText, color: "bg-sky-400/10 text-sky-300" };
  if (type.startsWith("CLIENT"))
    return { Icon: Users, color: "bg-amber-400/10 text-amber-300" };
  return { Icon: Activity, color: "bg-white/5 text-muted" };
}

export default function RecentActivity() {
  const { activities, isLoading, error } = useActivity({
    page: 1,
    limit: 4,
    sort: "NEWEST",
  });

  return (
    <article className="border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-unbounded text-[10px] font-bold uppercase tracking-wide text-muted">
          Recent activity
        </p>
        <Link href="/Activity" className="text-xs text-primary hover:underline">
          View all
        </Link>
      </div>
      {isLoading ? (
        <div className="mt-4 space-y-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-10 animate-pulse bg-white/3" />
          ))}
        </div>
      ) : error ? (
        <p className="mt-4 text-xs text-rose-200">
          Activity could not be loaded.
        </p>
      ) : activities.length ? (
        <div className="mt-4 space-y-4">
          {activities.map((activity) => {
            const { Icon, color } = activityStyle(activity.type);
            return (
              <div key={activity.id} className="flex min-w-0 gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center ${color}`}
                >
                  <Icon size={14} />
                </span>
                <p className="min-w-0 text-xs leading-5 text-muted">
                  <span className="block line-clamp-2 text-white/90">
                    {activity.description}
                  </span>
                  <span className="block text-[10px] text-muted/70">
                    {activityDate(activity.createdAt)}
                  </span>
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 py-5 text-center text-xs text-muted">
          No activity yet.
        </p>
      )}
    </article>
  );
}
