"use client";

import {
  Bell,
  ChartNoAxesColumnDecreasing,
  CreditCard,
  FileText,
  LayoutDashboard,
  RotateCcwClock,
  Settings,
  Users,
} from "lucide-react";
import { cn } from "../lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUnreadNotificationCount } from "../Notifications/useNotifications";
import type { User } from "../types/apiResponseType";
import ProfileAvatar from "./profileAvatar";
import { useEffect } from "react";

const sidebarSections = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", icon: LayoutDashboard, link: "/" }],
  },
  {
    title: "Management",
    items: [
      { label: "Invoices", icon: FileText, link: "/Invoices" },
      { label: "Clients", icon: Users, link: "/Clients" },
      { label: "Payments", icon: CreditCard, link: "/Payments" },
      { label: "Activity", icon: RotateCcwClock, link: "/Activity" },
    ],
  },
  {
    title: "Analytics",
    items: [
      { label: "Reports", icon: ChartNoAxesColumnDecreasing, link: "/Reports" },
    ],
  },
];

const bottomNavigation = [
  { label: "Notifications", icon: Bell, link: "/Notifications" },
  { label: "Settings", icon: Settings, link: "/Settings" },
];

function Sidebar({
  user,
  profileImageUrl,
  isProfileImageLoading = false,
  isMobileMenuOpen,
  onMobileMenuClose,
}: {
  user?: User;
  profileImageUrl?: string | null;
  isProfileImageLoading?: boolean;
  isMobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
}) {
  const pathName = usePathname();
  const unreadNotificationCount = useUnreadNotificationCount();

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onMobileMenuClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isMobileMenuOpen, onMobileMenuClose]);

  return (
    <div
      id="dashboard-navigation"
      className={cn(
        "absolute inset-0 z-40 shrink-0 transition-[visibility] md:relative md:inset-auto md:z-auto md:visible md:pointer-events-auto",
        isMobileMenuOpen
          ? "visible pointer-events-auto"
          : "invisible pointer-events-none",
      )}
    >
      <button
        type="button"
        tabIndex={isMobileMenuOpen ? 0 : -1}
        aria-label="Close navigation menu"
        onClick={onMobileMenuClose}
        className={cn(
          "absolute inset-0 bg-black/55 transition-opacity md:hidden",
          isMobileMenuOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <aside
        className={cn(
          "absolute inset-y-0 left-0 z-10 flex h-full w-[min(19rem,calc(100vw-3rem))] flex-col overflow-hidden border-r border-border bg-secondary pt-2 font-grotesk transition-transform duration-200 ease-out md:relative md:inset-auto md:z-auto md:h-full md:w-60 md:translate-x-0",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-5">
        {sidebarSections.map((section) => (
          <div key={section.title} className=" space-y-2">
            <h3 className="font-unbounded px-3 text-[10px] font-medium uppercase tracking-wider text-gray-400">
              {section.title}
            </h3>
            <ul className="space-y-1 pl-1.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.label}>
                    <Link
                      href={item.link}
                      onClick={onMobileMenuClose}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors cursor-pointer",
                        pathName === item.link
                          ? "bg-white/10 text-white hover:bg-white/15"
                          : "text-gray-300 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      <Icon size={18} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        </nav>

        <div className="shrink-0 border-t border-border p-3">
        <div className="space-y-1">
          {bottomNavigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                href={item.link}
                key={item.label}
                onClick={onMobileMenuClose}
                className={cn(
                  "relative flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm  transition-colors cursor-pointer",
                  pathName === item.link
                    ? "bg-white/10 text-white hover:bg-white/15"
                    : "text-gray-300 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon size={18} />
                {item.label}
                {item.label === "Notifications" &&
                  unreadNotificationCount > 0 && (
                    <span
                      aria-label={`${unreadNotificationCount} unread notifications`}
                      className="absolute left-[1.55rem] top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white"
                    >
                      {unreadNotificationCount > 99
                        ? "99+"
                        : unreadNotificationCount}
                    </span>
                  )}
              </Link>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-3 border-t border-border px-3 pt-4">
          <ProfileAvatar
            user={user}
            imageUrl={profileImageUrl}
            isImageLoading={isProfileImageLoading}
            className="h-9 w-9"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {user?.name ?? "Account"}
            </p>
            <p className="truncate text-xs text-gray-400">
              {user?.email ?? ""}
            </p>
          </div>
        </div>
        </div>
      </aside>
    </div>
  );
}

export default Sidebar;
