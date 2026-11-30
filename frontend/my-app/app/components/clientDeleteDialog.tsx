"use client";

import { useCallback } from "react";
import { useClickOutside } from "../hooks/useClickOutside";
import type { clientType } from "../types/clientType";

export default function ClientDeleteDialog({
  client,
  isDeleting,
  onClose,
  onConfirm,
}: {
  client: clientType;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const closeFromOutside = useCallback(() => {
    if (!isDeleting) onClose();
  }, [isDeleting, onClose]);
  const dialogRef = useClickOutside(closeFromOutside);

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/70 p-4">
      <section
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-client-title"
        className="w-full max-w-md border border-border bg-card"
      >
        <div className="border-b border-border px-5 py-4">
          <h2 id="delete-client-title" className="text-base font-semibold text-white">
            Delete {client.name}?
          </h2>
          <p className="mt-2 text-xs leading-5 text-muted">
            This removes the client from your list. Invoices linked to this client may prevent deletion.
          </p>
        </div>
        <div className="flex justify-end gap-2 p-5">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="border border-border px-3 py-2 text-xs font-semibold text-muted hover:bg-white/5 disabled:opacity-50"
          >
            Keep client
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="bg-red-500 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            {isDeleting ? "Deleting…" : "Delete client"}
          </button>
        </div>
      </section>
    </div>
  );
}
