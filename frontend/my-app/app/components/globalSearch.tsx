"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowUpRight,
  Bell,
  CreditCard,
  FileText,
  LayoutDashboard,
  Search,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useClickOutside } from "../hooks/useClickOutside";
import { searchApp, type GlobalSearchGroup } from "../services/globalSearch";

const groupIcons = {
  Pages: LayoutDashboard,
  Invoices: FileText,
  Clients: Users,
  Payments: CreditCard,
  Activity,
  Notifications: Bell,
} as const;

function SearchResults({
  groups,
  isLoading,
  isError,
  query,
  close,
}: {
  groups: GlobalSearchGroup[];
  isLoading: boolean;
  isError: boolean;
  query: string;
  close: () => void;
}) {
  if (query.trim().length < 2) {
    return (
      <p className="px-4 py-5 text-center text-xs text-muted">
        Search at least 2 characters across pages, clients, invoices, payments,
        activity, and notifications.
      </p>
    );
  }

  if (isLoading) {
    return (
      <p className="px-4 py-5 text-center text-xs text-muted">Searching…</p>
    );
  }

  if (isError) {
    return (
      <p role="alert" className="px-4 py-5 text-center text-xs text-rose-300">
        Search is unavailable right now. Please try again.
      </p>
    );
  }

  if (!groups.length) {
    return (
      <p className="px-4 py-5 text-center text-xs text-muted">
        No matches for “{query.trim()}”.
      </p>
    );
  }

  return (
    <div className="dashboard-scrollbar max-h-[min(65dvh,34rem)] overflow-y-auto overscroll-contain scrollbar-gutter-stable p-1.5 pr-2">
      {groups.map((group) => {
        const Icon =
          groupIcons[group.label as keyof typeof groupIcons] ?? Search;
        return (
          <section key={group.label} className="mb-1 last:mb-0">
            <h2 className="px-2.5 pb-1 pt-2 text-[9px] font-semibold uppercase tracking-wider text-muted">
              {group.label}
            </h2>
            {group.items.map((item) => (
              <Link
                key={`${group.label}-${item.id}`}
                href={item.href}
                onClick={close}
                className="flex min-w-0 items-center gap-3 px-2.5 py-2.5 text-left transition-colors hover:bg-white/5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-border bg-secondary text-muted">
                  <Icon size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium text-white">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-muted">
                    {item.subtitle}
                  </span>
                </span>
                <ArrowUpRight size={13} className="shrink-0 text-muted" />
              </Link>
            ))}
          </section>
        );
      })}
    </div>
  );
}

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isDesktopOpen, setIsDesktopOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const closeSearch = useCallback(() => {
    setIsDesktopOpen(false);
    setIsMobileOpen(false);
  }, []);
  const rootRef = useClickOutside(closeSearch, isDesktopOpen || isMobileOpen);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [query]);

  const search = useQuery({
    queryKey: ["navbar-global-search", debouncedQuery],
    queryFn: () => searchApp(debouncedQuery),
    enabled: (isDesktopOpen || isMobileOpen) && debouncedQuery.length >= 2,
    staleTime: 15_000,
  });

  useEffect(() => {
    if (isMobileOpen) mobileInputRef.current?.focus();
  }, [isMobileOpen]);

  useEffect(() => {
    function handleSearchShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (window.matchMedia("(max-width: 767px)").matches) {
          setIsMobileOpen(true);
        } else {
          setIsDesktopOpen(true);
          requestAnimationFrame(() => desktopInputRef.current?.focus());
        }
      }
    }
    document.addEventListener("keydown", handleSearchShortcut);
    return () => document.removeEventListener("keydown", handleSearchShortcut);
  }, []);

  function updateQuery(value: string) {
    setQuery(value.slice(0, 50));
  }

  const isDebouncing = query.trim() !== debouncedQuery;
  const resultProps = {
    groups: search.data ?? [],
    isLoading: isDebouncing || search.isFetching,
    isError: search.isError,
    query,
    close: closeSearch,
  };

  return (
    <div ref={rootRef} className="relative min-w-0">
      <div role="search" className="relative hidden md:block">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          ref={desktopInputRef}
          type="search"
          value={query}
          onFocus={() => setIsDesktopOpen(true)}
          onChange={(event) => updateQuery(event.target.value)}
          aria-label="Search the app"
          placeholder="Search everything..."
          className="w-56 border border-border bg-main py-2 pl-9 pr-14 text-xs text-white outline-none placeholder:text-muted focus:border-border focus:ring-0 lg:w-72"
        />
        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 border border-border bg-secondary px-1.5 py-0.5 text-[9px] text-muted">
          Ctrl K
        </kbd>
        {isDesktopOpen && (
          <div className="absolute left-0 top-full z-50 mt-2 w-[min(34rem,calc(100vw-2rem))] border border-border bg-card shadow-xl">
            <SearchResults {...resultProps} />
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setIsMobileOpen(true)}
        aria-label="Search the app"
        className="inline-flex h-9 w-9 items-center justify-center border border-border text-muted transition-colors hover:bg-white/5 hover:text-white md:hidden"
      >
        <Search size={17} />
      </button>

      {isMobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search the app"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeSearch();
          }}
          className="fixed inset-0 z-100 bg-main p-3 sm:p-4 md:hidden"
        >
          <div className="mx-auto max-w-2xl">
            <div className="flex items-center gap-2">
              <label className="relative min-w-0 flex-1">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  ref={mobileInputRef}
                  type="search"
                  value={query}
                  onChange={(event) => updateQuery(event.target.value)}
                  aria-label="Search the app"
                  placeholder="Search pages, clients, invoices..."
                  className="w-full border border-border bg-secondary py-3 pl-9 pr-3 text-sm text-white outline-none placeholder:text-muted focus:border-border focus:ring-0"
                />
              </label>
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-border text-muted hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-3 border border-border bg-card">
              <SearchResults {...resultProps} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
