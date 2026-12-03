import {
  Bell,
  Check,
  CircleAlert,
  CreditCard,
  Eye,
  FileText,
  Send,
  UserRoundPlus,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type {
  NotificationRecord,
  NotificationType,
} from "../services/notificationApi";

const notificationIcons: Record<
  NotificationType,
  { icon: LucideIcon; className: string }
> = {
  PAYMENT_RECEIVED: {
    icon: CreditCard,
    className: "bg-primary/10 text-primary",
  },
  PAYMENT_PAID: {
    icon: Check,
    className: "bg-emerald-400/10 text-emerald-300",
  },
  PAYMENT_FAILED: {
    icon: CircleAlert,
    className: "bg-red-500/10 text-red-400",
  },
  INVOICE_OVERDUE: {
    icon: CircleAlert,
    className: "bg-red-500/10 text-red-400",
  },
  INVOICE_CREATED: {
    icon: FileText,
    className: "bg-amber-400/10 text-amber-400",
  },
  INVOICE_VIEWED: {
    icon: Eye,
    className: "bg-violet-400/10 text-violet-400",
  },
  CLIENT_CREATED: {
    icon: UserRoundPlus,
    className: "bg-teal-400/10 text-teal-400",
  },
  INVOICE_DUE_SOON: {
    icon: FileText,
    className: "bg-sky-400/10 text-sky-400",
  },
  REMINDER_SENT: {
    icon: Send,
    className: "bg-violet-400/10 text-violet-400",
  },
};

const fallbackIcon = {
  icon: Bell,
  className: "bg-border/40 text-muted",
};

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

export default function NotificationRow({
  notification,
  isMarkingRead,
  onMarkRead,
}: {
  notification: NotificationRecord;
  isMarkingRead: boolean;
  onMarkRead: (notification: NotificationRecord) => void;
}) {
  const config = notificationIcons[notification.type] ?? fallbackIcon;
  const Icon = config.icon;

  return (
    <article
      className={`flex gap-4 px-5 py-4 transition-colors hover:bg-white/2.5 ${!notification.isRead ? "bg-sky-400/2.5" : ""}`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-sm ${config.className}`}
      >
        <Icon size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-white">{notification.title}</p>
          <time
            dateTime={notification.createdAt}
            className="shrink-0 text-[10px] text-muted"
          >
            {notificationTime(notification.createdAt)}
          </time>
        </div>
        <p className="mt-1 text-xs leading-5 text-muted">
          {notification.message}
        </p>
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
      {!notification.isRead && (
        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sky-400" />
      )}
    </article>
  );
}
