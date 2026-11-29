"use client";

import Link from "next/link";
import { Check, Info, X, XCircle } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

export type ActionFeedback = {
  tone?: "success" | "error" | "info";
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  duration?: number;
};

type FeedbackItem = ActionFeedback & { id: number };
type FeedbackContextValue = { notify: (feedback: ActionFeedback) => void };

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

const toneStyles = {
  success: {
    icon: Check,
    iconClass: "border-primary/25 bg-primary/10 text-primary",
    borderClass: "border-l-primary",
  },
  error: {
    icon: XCircle,
    iconClass: "border-red-400/25 bg-red-400/10 text-red-400",
    borderClass: "border-l-red-400",
  },
  info: {
    icon: Info,
    iconClass: "border-sky-400/25 bg-sky-400/10 text-sky-400",
    borderClass: "border-l-sky-400",
  },
};

export function ActionFeedbackProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (feedback: ActionFeedback) => {
      const id = ++nextId.current;
      const duration = feedback.duration ?? 6500;
      setItems((current) => [...current, { ...feedback, id }].slice(-4));
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), duration),
      );
    },
    [dismiss],
  );

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timers.current.clear();
    },
    [],
  );

  return (
    <FeedbackContext.Provider value={{ notify }}>
      {children}
      <div
        aria-live="polite"
        aria-relevant="additions text"
        className="pointer-events-none fixed bottom-5 right-5 z-100 flex w-[min(24rem,calc(100vw-2.5rem))] flex-col gap-3"
      >
        {items.map((item) => {
          const tone = item.tone ?? "success";
          const style = toneStyles[tone];
          const Icon = style.icon;
          return (
            <article
              key={item.id}
              role={tone === "error" ? "alert" : "status"}
              className={`action-feedback pointer-events-auto overflow-hidden border border-border border-l-2 ${style.borderClass} bg-card`}
            >
              <div className="flex items-start gap-3 p-4">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center border ${style.iconClass}`}
                >
                  <Icon size={17} />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-sm font-semibold text-white">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    {item.description}
                  </p>
                  {item.actionHref && item.actionLabel && (
                    <Link
                      href={item.actionHref}
                      onClick={() => dismiss(item.id)}
                      className="mt-2 inline-flex items-center text-xs font-semibold text-primary hover:text-primary/80"
                    >
                      {item.actionLabel}
                    </Link>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => dismiss(item.id)}
                  className="p-1 text-muted transition-colors hover:bg-white/5 hover:text-white"
                >
                  <X size={15} />
                </button>
              </div>
              <div className="h-0.5 bg-white/5">
                <span
                  className="action-feedback-progress block h-full origin-left bg-white/20"
                  style={{ animationDuration: `${item.duration ?? 6500}ms` }}
                />
              </div>
            </article>
          );
        })}
      </div>
    </FeedbackContext.Provider>
  );
}

export function useActionFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error(
      "useActionFeedback must be used inside ActionFeedbackProvider",
    );
  }
  return context;
}
