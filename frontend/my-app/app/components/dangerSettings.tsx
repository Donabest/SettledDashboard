"use client";

import { Ban, Trash2 } from "lucide-react";
import { useState } from "react";
import { prop } from "../utils/type";
import ConfirmDeleteAndDeactivateModal from "./confirmDeleteAndDeactivateModal";
import SettingsHeader from "./settingsHeader";
import { deactivateMyAccount, deleteMyAccount } from "../services/userApi";
import { clearAuthSession } from "../services/authSessions";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useActionFeedback } from "../context/actionFeedback";

function DangerSettings({ activeTab }: prop) {
  const [action, setAction] = useState<"deactivate" | "delete" | null>(null);
  const [confirmation, setConfirmation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();

  if (activeTab !== "Danger zone") return null;

  function closeDialog() {
    if (isSubmitting) return;
    setAction(null);
    setConfirmation("");
    setError("");
  }

  async function confirmAction() {
    if (!action) return;
    setIsSubmitting(true);
    setError("");
    try {
      if (action === "delete") {
        await deleteMyAccount();
      } else {
        await deactivateMyAccount();
      }
      notify({
        title: action === "delete" ? "Account deleted" : "Account deactivated",
        description:
          action === "delete"
            ? "Your account and workspace data were removed."
            : "Your account has been deactivated.",
      });
      clearAuthSession();
      queryClient.clear();
      router.replace("/login");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <SettingsHeader
        title="Danger zone"
        desc="Sensitive account actions that may affect access to your workspace."
      />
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
        onConfirm={() => void confirmAction()}
        isSubmitting={isSubmitting}
        error={error}
      />
    </div>
  );
}

export default DangerSettings;
