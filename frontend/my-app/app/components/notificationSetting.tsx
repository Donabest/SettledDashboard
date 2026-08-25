import { Save } from "lucide-react";

type prop = {
  activeTab: string;
};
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
            <div className="flex items-center justify-between gap-5 py-4">
              <div>
                <p className="text-sm font-medium text-white">
                  Email notifications
                </p>
                <p className="mt-1 text-xs text-muted">
                  Receive important account updates by email.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-5 py-4">
              <div>
                <p className="text-sm font-medium text-white">
                  Overdue reminders
                </p>
                <p className="mt-1 text-xs text-muted">
                  Get notified when an invoice becomes overdue.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-5 py-4">
              <div>
                <p className="text-sm font-medium text-white">Weekly summary</p>
                <p className="mt-1 text-xs text-muted">
                  A weekly overview of invoices and payments.
                </p>
              </div>
            </div>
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
