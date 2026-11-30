"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { deleteInvoice } from "../services/invoiceApi";
import type { invoiceType } from "../types/invoiceType";
import { useActionFeedback } from "../context/actionFeedback";
import { useClickOutside } from "../hooks/useClickOutside";

export default function InvoiceDeleteDialog({
  invoice,
  onClose,
}: {
  invoice: invoiceType;
  onClose: () => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const [isDeleting, setIsDeleting] = useState(false);
  const closeFromOutside = useCallback(() => {
    if (!isDeleting) onClose();
  }, [isDeleting, onClose]);
  const dialogRef = useClickOutside(closeFromOutside);
  const invoiceRef =
    invoice.invRef ||
    `${invoice.businessSnapshot.invoicePrefix}${invoice.businessSnapshot.invoiceNumber}`;

  async function remove() {
    setIsDeleting(true);
    try {
      await deleteInvoice(invoice.id);
      await queryClient.invalidateQueries({ queryKey: ["invoices"] });
      notify({
        tone: "success",
        title: "Invoice deleted",
        description: `${invoiceRef} was removed.`,
        actionLabel: "View invoices",
        actionHref: "/Invoices",
      });
      router.push("/Invoices");
    } catch (error) {
      notify({
        tone: "error",
        title: "Couldn't delete invoice",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
      setIsDeleting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-invoice-title"
        className="w-full max-w-md border border-border bg-card"
      >
        <div className="border-b border-border px-5 py-4">
          <h2
            id="delete-invoice-title"
            className="text-base font-semibold text-white"
          >
            Delete invoice {invoiceRef}?
          </h2>
          <p className="mt-2 text-xs leading-5 text-muted">
            This permanently deletes the invoice and its payment schedule. This
            can’t be undone.
          </p>
        </div>
        <div className="flex justify-end gap-2 p-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="border border-border px-3 py-2 text-xs font-semibold text-muted hover:bg-white/5 disabled:opacity-50"
          >
            Keep invoice
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={isDeleting}
            className="bg-red-500 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            {isDeleting ? "Deleting…" : "Delete invoice"}
          </button>
        </div>
      </div>
    </div>
  );
}
