import { AlertTriangle } from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import { useClickOutside } from "../hooks/useClickOutside";

type props = {
  action: "deactivate" | "delete" | null;
  confirm: string;
  setConfirm: Dispatch<SetStateAction<string>>;
  close: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
  error: string;
};
function ConfirmDeleteAndDeactivateModal({
  action,
  confirm,
  close,
  setConfirm,
  onConfirm,
  isSubmitting,
  error,
}: props) {
  const ref = useClickOutside(isSubmitting ? () => {} : close);
  const isDelete = action === "delete";

  const canContinue = isDelete
    ? confirm === "DELETE"
    : confirm === "DEACTIVATE";

  return (
    <>
      {action && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="danger-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div
            ref={ref}
            className="w-full max-w-md border border-border bg-card p-5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-red-500/10 text-red-400">
              <AlertTriangle size={20} />
            </div>
            <h3
              id="danger-dialog-title"
              className="mt-4 text-lg font-medium text-white"
            >
              {isDelete ? "Delete your account?" : "Deactivate your account?"}
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              {isDelete
                ? "This will permanently remove your account. Type DELETE below to confirm."
                : "You will lose access until the account is reactivated. Type DEACTIVATE below to confirm."}
            </p>
            <input
              autoFocus
              value={confirm}
              disabled={isSubmitting}
              onChange={(event) => setConfirm(event.target.value)}
              placeholder={isDelete ? "Type DELETE" : "Type DEACTIVATE"}
              className="mt-5 w-full rounded-sm border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none placeholder:text-muted focus:border-red-500/60"
            />
            {error && (
              <p role="alert" className="mt-2 text-xs text-red-300">
                {error}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={close}
                disabled={isSubmitting}
                className="rounded-sm border border-border px-3 py-2 text-xs text-muted cursor-pointer hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>
              <button
                disabled={!canContinue || isSubmitting}
                onClick={onConfirm}
                className="rounded-sm bg-red-500 px-3 py-2 text-xs font-medium text-white transition-colors cursor-pointer hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSubmitting
                  ? "Please wait…"
                  : isDelete
                    ? "Delete account"
                    : "Deactivate account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ConfirmDeleteAndDeactivateModal;
