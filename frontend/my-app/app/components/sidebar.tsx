import {
  Bell,
  ChartNoAxesColumnDecreasing,
  CreditCard,
  FileText,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";

const sidebarSections = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Management",
    items: [
      { label: "Invoices", icon: FileText },
      { label: "Clients", icon: Users },
      { label: "Payments", icon: CreditCard },
    ],
  },
  {
    title: "Analytics",
    items: [{ label: "Reports", icon: ChartNoAxesColumnDecreasing }],
  },
];

const bottomNavigation = [
  { label: "Notifications", icon: Bell },
  { label: "Settings", icon: Settings },
];

function Sidebar() {
  const [active, setActive] = useState<string>("Dashboard");

  return (
    <aside className="font-grotesk bg-secondary w-60 shrink-0 flex flex-col border-r border-border overflow-hidden">
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-7">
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
                    <button
                      onClick={() => setActive(item.label)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors cursor-pointer",
                        active === item.label
                          ? "bg-primary/10 text-primary hover:bg-primary/15"
                          : "text-gray-300 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      <Icon size={18} />
                      {item.label}
                    </button>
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
              <button
                key={item.label}
                onClick={() => setActive(item.label)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm  transition-colors cursor-pointer",
                  active === item.label
                    ? "bg-primary/10 text-primary hover:bg-primary/15"
                    : "text-gray-300 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-3 border-t border-border px-3 pt-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-secondary">
            JD
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">John Doe</p>
            <p className="truncate text-xs text-gray-400">john.doe@gmail.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
