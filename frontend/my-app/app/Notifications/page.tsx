"use client";

import {
  Bell,
  CheckCheck,
  CircleAlert,
  CreditCard,
  FileText,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { notifications } from "../data/notifications";

const notificationIcons = {
  payment: { icon: CreditCard, className: "bg-primary/10 text-primary" },
  overdue: { icon: CircleAlert, className: "bg-red-500/10 text-red-400" },
  invoice: { icon: FileText, className: "bg-amber-400/10 text-amber-400" },
  client: { icon: Users, className: "bg-sky-400/10 text-sky-400" },
};

function Page() {
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [readIds, setReadIds] = useState<number[]>([]);
  const visibleNotifications = useMemo(
    () =>
      notifications.filter((notification) => {
        const isUnread =
          notification.unread && !readIds.includes(notification.id);
        return !showUnreadOnly || isUnread;
      }),
    [showUnreadOnly, readIds],
  );
  const unreadCount = notifications.filter(
    (notification) => notification.unread && !readIds.includes(notification.id),
  ).length;

  return (
    <div className="dashboard-scrollbar flex-1 overflow-auto p-4 font-grotesk">
      <div className="mx-auto max-w-7xl py-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-unbounded text-[10px] font-bold uppercase tracking-wider text-sky-400">
              Updates
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-white">
              Notifications
            </h1>
            <p className="mt-2 text-sm text-muted">
              Stay on top of payments, invoices, and client activity.
            </p>
          </div>
          <button
            onClick={() =>
              setReadIds(
                notifications
                  .filter((notification) => notification.unread)
                  .map((notification) => notification.id),
              )
            }
            disabled={!unreadCount}
            className="flex items-center justify-center gap-2 rounded-sm border border-border px-3 py-2 text-xs font-medium text-muted transition-colors cursor-pointer hover:text-sky-400 disabled:opacity-40"
          >
            <CheckCheck size={16} />
            Mark all as read
          </button>
        </div>

        <section className="mt-7 overflow-hidden rounded-sm border border-border bg-card">
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-sky-400/10 text-sky-400">
                <Bell size={18} />
              </span>
              <div>
                <p className="text-sm font-medium text-white">Your inbox</p>
                <p className="text-xs text-muted">
                  {unreadCount
                    ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
                    : "You are all caught up"}
                </p>
              </div>
            </div>
            <div className="flex rounded-sm border border-border p-0.5 text-xs">
              <button
                onClick={() => setShowUnreadOnly(false)}
                className={`rounded-sm px-3 py-1.5 transition-colors cursor-pointer ${!showUnreadOnly ? "bg-sky-400/10 text-sky-400" : "text-muted hover:text-white"}`}
              >
                All
              </button>
              <button
                onClick={() => setShowUnreadOnly(true)}
                className={`rounded-sm px-3 py-1.5 transition-colors cursor-pointer ${showUnreadOnly ? "bg-sky-400/10 text-sky-400" : "text-muted hover:text-white"}`}
              >
                Unread
              </button>
            </div>
          </div>
          <div className="divide-y divide-border/70">
            {visibleNotifications.map((notification) => {
              const config =
                notificationIcons[
                  notification.type as keyof typeof notificationIcons
                ];
              const Icon = config.icon;
              const isUnread =
                notification.unread && !readIds.includes(notification.id);
              return (
                <article
                  key={notification.id}
                  className={`flex gap-4 px-5 py-4 transition-colors hover:bg-white/2.5 ${isUnread ? "bg-sky-400/2.5" : ""}`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-sm ${config.className}`}
                  >
                    <Icon size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-white">
                        {notification.title}
                      </p>
                      <span className="shrink-0 text-[10px] text-muted">
                        {notification.time}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      {notification.message}
                    </p>
                  </div>
                  {isUnread && (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-400" />
                  )}
                </article>
              );
            })}
          </div>
          {!visibleNotifications.length && (
            <div className="py-16 text-center">
              <CheckCheck size={24} className="mx-auto text-primary" />
              <p className="mt-3 text-sm font-medium text-white">
                No unread notifications
              </p>
              <p className="mt-1 text-xs text-muted">
                You have seen everything for now.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Page;
