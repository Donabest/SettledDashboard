"use client";

import {
  Bell,
  CreditCard,
  FileText,
  Save,
  Users,
  WalletCards,
} from "lucide-react";
import { useState } from "react";
import type { prop } from "../utils/type";
import type { UserSettingsInput } from "../services/settingsApi";
import {
  useSaveUserSettings,
  useUserSettings,
} from "../Settings/useUserSettings";
import { Switch } from "./ui/switch";
import SettingsHeader from "./settingsHeader";

const preferences = [
  {
    key: "invoiceNotifications",
    title: "Invoice activity",
    description: "When invoices are created or first viewed by a client.",
    icon: FileText,
  },
  {
    key: "paymentNotifications",
    title: "Payment updates",
    description: "When payments succeed, fail, or complete an invoice.",
    icon: CreditCard,
  },
  {
    key: "clientNotifications",
    title: "New clients",
    description: "When a client is added to your workspace.",
    icon: Users,
  },
  {
    key: "reminderNotifications",
    title: "Due date reminders",
    description: "When an invoice is due soon or becomes overdue.",
    icon: WalletCards,
  },
] as const;

function NotificationSetting({ activeTab }: prop) {
  const { settings, isLoading } = useUserSettings();
  const { saveSettings, isSaving } = useSaveUserSettings();
  const [draft, setDraft] = useState<UserSettingsInput>({});
  if (activeTab !== "Notifications") return null;

  const enabled = Boolean(
    draft.notificationsEnabled ?? settings?.notificationsEnabled ?? true,
  );

  async function save() {
    try {
      await saveSettings(draft);
      setDraft({});
    } catch {
      // The shared settings mutation reports the server error.
    }
  }

  return (
    <div>
      <SettingsHeader
        title="Notifications"
        desc="Choose which in-app events should appear in your notification center."
      />
      {isLoading && !settings ? (
        <div className="mt-5 h-56 animate-pulse bg-white/3" />
      ) : (
        settings && (
          <>
            <div className="mt-4 flex items-start justify-between gap-3 border border-border bg-secondary/50 p-3 sm:items-center sm:gap-5 sm:p-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-border bg-card text-muted">
                  <Bell size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">
                    In-app notifications
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    Pause or resume all notification events.
                  </p>
                </div>
              </div>
              <Switch
                checked={enabled}
                onCheckedChange={(value) =>
                  setDraft((current) => ({
                    ...current,
                    notificationsEnabled: value,
                  }))
                }
                aria-label="Enable in-app notifications"
                className="shrink-0"
              />
            </div>
            <div
              className={`mt-2 divide-y divide-border ${!enabled ? "opacity-50" : ""}`}
            >
              {preferences.map((item) => {
                const Icon = item.icon;
                const checked = Boolean(draft[item.key] ?? settings[item.key]);
                return (
                  <div
                    key={item.key}
                    className="flex items-start justify-between gap-3 py-4 sm:items-center sm:gap-5"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <Icon size={16} className="mt-0.5 shrink-0 text-muted" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-muted">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={checked}
                      disabled={!enabled}
                      onCheckedChange={(value) =>
                        setDraft((current) => ({
                          ...current,
                          [item.key]: value,
                        }))
                      }
                      aria-label={item.title}
                      className="shrink-0"
                    />
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => void save()}
              disabled={isSaving || Object.keys(draft).length === 0}
              className="mt-6 inline-flex items-center gap-2 border border-border px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={15} />
              {isSaving ? "Saving…" : "Save notification settings"}
            </button>
          </>
        )
      )}
    </div>
  );
}

export default NotificationSetting;
