"use client";

import { Bell, CheckCheck } from "lucide-react";
import { useState } from "react";
import PageHeader from "../components/pageHeader";
import NotificationRow from "./notificationRow";
import {
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useNotifications,
} from "./useNotifications";

function Page() {
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const { notifications, meta, unreadCount, isLoading, isFetching, error } =
    useNotifications(page, showUnreadOnly);
  const markOne = useMarkNotificationAsRead();
  const markAll = useMarkAllNotificationsAsRead();

  return (
    <div className="dashboard-scrollbar min-w-0 flex-1 overflow-auto p-3 font-grotesk sm:p-4">
      <div className="mx-auto max-w-7xl py-3 sm:py-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <PageHeader
            title="Updates"
            currentPage="Notifications"
            desc="Stay on top of payments, invoices, and client activity."
          />
          <button
            type="button"
            onClick={() => markAll.mutate()}
            disabled={!unreadCount || markAll.isPending}
            className="flex items-center justify-center gap-2 border border-border px-3 py-2 text-xs font-medium text-muted transition-colors hover:text-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck size={16} />
            {markAll.isPending ? "Updatingâ€¦" : "Mark all as read"}
          </button>
        </div>

        <section className="mt-7 overflow-hidden border border-border bg-card">
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center bg-sky-400/10 text-sky-400">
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
            <div className="flex border border-border p-0.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setShowUnreadOnly(false);
                  setPage(1);
                }}
                aria-pressed={!showUnreadOnly}
                className={`px-3 py-1.5 transition-colors ${!showUnreadOnly ? "bg-sky-400/10 text-sky-400" : "text-muted hover:text-white"}`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUnreadOnly(true);
                  setPage(1);
                }}
                aria-pressed={showUnreadOnly}
                className={`px-3 py-1.5 transition-colors ${showUnreadOnly ? "bg-sky-400/10 text-sky-400" : "text-muted hover:text-white"}`}
              >
                Unread
              </button>
            </div>
          </div>

          {isLoading ? (
            <p className="py-16 text-center text-sm text-muted">
              Loading notificationsâ€¦
            </p>
          ) : error ? (
            <p role="alert" className="py-16 text-center text-sm text-red-300">
              Couldnâ€™t load notifications. {error.message}
            </p>
          ) : notifications.length ? (
            <div className="divide-y divide-border/70">
              {notifications.map((notification) => (
                <NotificationRow
                  key={notification.id}
                  notification={notification}
                  isMarkingRead={markOne.isPending}
                  onMarkRead={(item) => markOne.mutate(item.id)}
                />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <CheckCheck size={24} className="mx-auto text-primary" />
              <p className="mt-3 text-sm font-medium text-white">
                {showUnreadOnly
                  ? "No unread notifications"
                  : "No notifications yet"}
              </p>
              <p className="mt-1 text-xs text-muted">
                {showUnreadOnly
                  ? "You have seen everything for now."
                  : "New payment and invoice updates will appear here."}
              </p>
            </div>
          )}
        </section>

        {!error && meta && meta.totalPages > 1 && (
          <div className="mt-3 flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted">
            <span>
              Page {meta.page} of {meta.totalPages} Â· {meta.total}{" "}
              notifications
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => current - 1)}
                disabled={page <= 1 || isFetching}
                className="border border-border px-3 py-1.5 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={page >= meta.totalPages || isFetching}
                className="border border-border px-3 py-1.5 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Page;
