"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Check,
  CheckCheck,
  CircleAlert,
  CreditCard,
  FileText,
  Send,
} from "lucide-react";
import { useState } from "react";
import PageHeader from "../components/pageHeader";
import NavigationButton from "../components/navigationButtons";
import { useActionFeedback } from "../context/actionFeedback";
import {
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../services/notificationApi";
import type { NotificationRecord, NotificationType } from "../services/notificationApi";
import { useNotifications } from "./useNotifications";

const notificationIcons = {
  PAYMENT_RECEIVED: { icon: CreditCard, className: "bg-primary/10 text-primary" },
  PAYMENT_PAID: { icon: CheckCheck, className: "bg-emerald-400/10 text-emerald-300" },
  PAYMENT_FAILED: { icon: CircleAlert, className: "bg-red-500/10 text-red-400" },
  INVOICE_OVERDUE: { icon: CircleAlert, className: "bg-red-500/10 text-red-400" },
  INVOICE_CREATED: { icon: FileText, className: "bg-amber-400/10 text-amber-400" },
  INVOICE_DUE_SOON: { icon: FileText, className: "bg-sky-400/10 text-sky-400" },
  REMINDER_SENT: { icon: Send, className: "bg-violet-400/10 text-violet-400" },
} satisfies Record<NotificationType, { icon: typeof Bell; className: string }>;

function notificationTime(value: string) {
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

function NotificationRow({
  notification,
  isMarkingRead,
  onMarkRead,
}: {
  notification: NotificationRecord;
  isMarkingRead: boolean;
  onMarkRead: (notification: NotificationRecord) => void;
}) {
  const config = notificationIcons[notification.type];
  const Icon = config.icon;
  return (
    <article
      className={`flex gap-4 px-5 py-4 transition-colors hover:bg-white/2.5 ${!notification.isRead ? "bg-sky-400/2.5" : ""}`}
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-sm ${config.className}`}>
        <Icon size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-white">{notification.title}</p>
          <time dateTime={notification.createdAt} className="shrink-0 text-[10px] text-muted">
            {notificationTime(notification.createdAt)}
          </time>
        </div>
        <p className="mt-1 text-xs leading-5 text-muted">{notification.message}</p>
      </div>
      {!notification.isRead && (
        <button
          type="button"
          onClick={() => onMarkRead(notification)}
          disabled={isMarkingRead}
          aria-label={`Mark ${notification.title} as read`}
          title="Mark as read"
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center text-sky-400 transition-colors hover:bg-sky-400/10 hover:text-white disabled:opacity-50"
        >
          <span className="sr-only">Mark as read</span>
          <Check size={14} />
        </button>
      )}
      {!notification.isRead && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sky-400" />}
    </article>
  );
}

function Page() {
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const { notifications, meta, unreadCount, isLoading, isFetching, error } =
    useNotifications(page, showUnreadOnly);

  const markOne = useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (cause) => {
      notify({
        tone: "error",
        title: "Couldn’t update notification",
        description: cause instanceof Error ? cause.message : "Please try again.",
      });
    },
  });
  const markAll = useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      notify({ tone: "success", title: "Inbox cleared", description: "All notifications are marked as read." });
    },
    onError: (cause) => {
      notify({
        tone: "error",
        title: "Couldn’t update notifications",
        description: cause instanceof Error ? cause.message : "Please try again.",
      });
    },
  });

  return (
    <div className="dashboard-scrollbar flex-1 overflow-auto p-4 font-grotesk">
      <div className="mx-auto max-w-7xl py-6">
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
            {markAll.isPending ? "Updating…" : "Mark all as read"}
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
                onClick={() => { setShowUnreadOnly(false); setPage(1); }}
                aria-pressed={!showUnreadOnly}
                className={`px-3 py-1.5 transition-colors ${!showUnreadOnly ? "bg-sky-400/10 text-sky-400" : "text-muted hover:text-white"}`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => { setShowUnreadOnly(true); setPage(1); }}
                aria-pressed={showUnreadOnly}
                className={`px-3 py-1.5 transition-colors ${showUnreadOnly ? "bg-sky-400/10 text-sky-400" : "text-muted hover:text-white"}`}
              >
                Unread
              </button>
            </div>
          </div>

          {isLoading ? (
            <p className="py-16 text-center text-sm text-muted">Loading notifications…</p>
          ) : error ? (
            <p role="alert" className="py-16 text-center text-sm text-red-300">Couldn’t load notifications. {error.message}</p>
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
                {showUnreadOnly ? "No unread notifications" : "No notifications yet"}
              </p>
              <p className="mt-1 text-xs text-muted">
                {showUnreadOnly ? "You have seen everything for now." : "New payment and invoice updates will appear here."}
              </p>
            </div>
          )}
        </section>

        {!error && meta && meta.totalPages > 1 && (
          <div className="mt-3 flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted">
            <span>Page {meta.page} of {meta.totalPages} · {meta.total} notifications</span>
            <div className="flex gap-2">
              <button type="button" onClick={() => setPage((current) => current - 1)} disabled={page <= 1 || isFetching} className="border border-border px-3 py-1.5 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
              <button type="button" onClick={() => setPage((current) => current + 1)} disabled={page >= meta.totalPages || isFetching} className="border border-border px-3 py-1.5 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Page;
