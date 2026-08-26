"use client";

import { Ban, Trash2 } from "lucide-react";
import { useState } from "react";
import { prop } from "../utils/type";
import ConfirmDeleteAndDeactivateModal from "./confirmDeleteAndDeactivateModal";

function DangerSettings({ activeTab }: prop) {
  const [action, setAction] = useState<"deactivate" | "delete" | null>(null);
  const [confirmation, setConfirmation] = useState("");

  if (activeTab !== "Danger zone") return null;

  function closeDialog() {
    setAction(null);
    setConfirmation("");
  }

  return (
    <div>
      <div className="border-b border-border pb-5">
        <h2 className="text-lg font-medium text-white">Danger zone</h2>
        <p className="mt-1 text-sm text-muted">
          Sensitive account actions that may affect access to your workspace.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        <article className="flex flex-col gap-4 rounded-sm border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-medium text-white">
              Deactivate account
            </h3>
            <p className="mt-1 max-w-xl text-xs leading-5 text-muted">
              Temporarily disable access to your account. You can reactivate it
              later through support or your account flow.
            </p>
          </div>
          <button
            onClick={() => setAction("deactivate")}
            className="flex shrink-0 items-center justify-center gap-2 rounded-sm border border-amber-400/40 px-3 py-2 text-xs font-medium text-amber-400 transition-colors cursor-pointer hover:bg-amber-400/10"
          >
            <Ban size={15} />
            Deactivate
          </button>
        </article>
        <article className="flex flex-col gap-4 rounded-sm border border-red-500/30 bg-red-500/3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-medium text-white">Delete account</h3>
            <p className="mt-1 max-w-xl text-xs leading-5 text-muted">
              Permanently remove your profile, workspace access, and account
              data. This cannot be undone.
            </p>
          </div>
          <button
            onClick={() => setAction("delete")}
            className="flex shrink-0 items-center justify-center gap-2 rounded-sm border border-red-500/50 px-3 py-2 text-xs font-medium text-red-400 transition-colors cursor-pointer hover:bg-red-500/10"
          >
            <Trash2 size={15} />
            Delete account
          </button>
        </article>
      </div>

      <ConfirmDeleteAndDeactivateModal
        confirm={confirmation}
        setConfirm={setConfirmation}
        action={action}
        close={closeDialog}
      />
    </div>
  );
}

export default DangerSettings;
