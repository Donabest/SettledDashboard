import { Save } from "lucide-react";
import { Switch } from "./ui/switch";

type prop = {
  activeTab: string;
};

const notifySetting = [
  {
    title: "Email notifications",
    desc: "Receive important account updates by email.",
  },
  {
    title: "Overdue reminders",
    desc: "Get notified when an invoice becomes overdue.",
  },
  {
    title: "Weekly summary",
    desc: "A weekly overview of invoices and payments.",
  },
  {
    title: "New Client Added",
    desc: "When a new client is created",
  },
  {
    title: "Payment Received",
    desc: "When a payment is marked as confirmed",
  },
  {
    title: "Invoice Viewed",
    desc: "When a client opens an invoice link",
  },
];
function notificationSetting({ activeTab }: prop) {
  return (
    <>
      {activeTab === "Notifications" && (
        <div>
          <div className="border-b border-border pb-5">
            <h2 className="text-lg font-medium text-white">Notifications</h2>
            <p className="mt-1 text-sm text-muted">
              Choose the updates you want to receive.
            </p>
          </div>
          <div className="mt-3 divide-y divide-border">
            {notifySetting.map((el, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-5 py-4"
              >
                <div>
                  <p className="text-sm font-medium text-white">{el.title}</p>
                  <p className="mt-1 text-xs text-muted">{el.desc}</p>
                </div>
                <Switch checked />
              </div>
            ))}
          </div>
          <button className="mt-7 flex items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold text-secondary transition-colors ">
            <Save size={15} />
            Save notification settings
          </button>
        </div>
      )}
    </>
  );
}

export default notificationSetting;
