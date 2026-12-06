"use client";

import {
  AlertTriangle,
  Bell,
  Building2,
  FileText,
  User,
  ShieldCogCorner,
  HeartHandshake,
} from "lucide-react";
import { useState } from "react";
import NotificationSetting from "../components/notificationSetting";
import InvocingSettings from "../components/invocingSettings";
import BussinessSettings from "../components/bussinessSettings";
import ProfileSettings from "../components/profileSettings";
import { cn } from "../lib/utils";
import PageHeader from "../components/pageHeader";
import DangerSettings from "../components/dangerSettings";
import SecuritySetting from "../components/securitySetting";
import InvoiceTermsAndConditionSetting from "../components/invoiceTermsAndConditionSetting";

const settingTabs = [
  { label: "Profile", icon: User },
  { label: "Business", icon: Building2 },
  { label: "Invoicing", icon: FileText },
  { label: "Terms", icon: HeartHandshake },
  { label: "Notifications", icon: Bell },
  { label: "Security", icon: ShieldCogCorner },
  { label: "Danger zone", icon: AlertTriangle },
] as const;

type SettingsTab = (typeof settingTabs)[number]["label"];

function Page() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("Profile");

  return (
    <div className="dashboard-scrollbar min-w-0 flex-1 overflow-auto p-3 font-grotesk sm:p-4">
      <div className="mx-auto max-w-6xl py-3 sm:py-6">
        <PageHeader
          title="Workspace"
          currentPage="Settings"
          desc="Manage your account, business details, and invoicing preferences."
        />

        <section className="mt-7 grid gap-4 md:grid-cols-[200px_minmax(0,1fr)]">
          <aside className="h-fit rounded-sm border border-border bg-card p-2">
            <nav className="flex gap-1 overflow-x-auto md:flex-col">
              {settingTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.label}
                    onClick={() => setActiveTab(tab.label)}
                    className={cn(
                      "flex shrink-0 items-center gap-3 rounded-sm px-3 py-2.5 text-left text-sm transition-colors cursor-pointer",
                      activeTab === tab.label
                        ? "bg-white/10 text-white"
                        : "text-muted hover:bg-white/5 hover:text-white",
                    )}
                  >
                    <Icon size={17} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          <section className="min-w-0 rounded-sm border border-border bg-card p-3 sm:p-6">
            <ProfileSettings activeTab={activeTab} />
            <BussinessSettings activeTab={activeTab} />
            <InvocingSettings activeTab={activeTab} />
            <NotificationSetting activeTab={activeTab} />
            <DangerSettings activeTab={activeTab} />
            <SecuritySetting activeTab={activeTab} />
            <InvoiceTermsAndConditionSetting activeTab={activeTab} />
          </section>
        </section>
      </div>
    </div>
  );
}

export default Page;
