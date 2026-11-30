"use client";

import { useState } from "react";
import { Check, Copy, Download, Pencil, Send, Trash2 } from "lucide-react";
import { getAuthSession } from "../services/authSessions";
import { API_URL } from "../services/apiFetch";
import { sendInvoice } from "../services/invoiceApi";
import type { invoiceType } from "../types/invoiceType";
import { useActionFeedback } from "../context/actionFeedback";

export default function InvoiceDetailToolbar({
  invoice,
  canManage,
  onEdit,
  onDelete,
}: {
  invoice: invoiceType;
  canManage: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { notify } = useActionFeedback();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [hasSent, setHasSent] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);

  async function copyPublicLink() {
    const publicUrl = `${window.location.origin}/Invoices/public/${encodeURIComponent(invoice.slug)}`;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setHasCopied(true);
      window.setTimeout(() => setHasCopied(false), 2200);
    } catch {
      notify({
        tone: "error",
        title: "Couldn't copy link",
        description: "Copy the invoice URL from your browser address bar.",
      });
    }
  }

  async function sendToClient() {
    setIsSending(true);
    try {
      await sendInvoice(invoice.id);
      setHasSent(true);
      notify({
        tone: "success",
        title: "Invoice sent",
        description: `${invoice.clientSnapshot.email} received the invoice and PDF attachment.`,
      });
    } catch (error) {
      notify({
        tone: "error",
        title: "Couldn't send invoice",
        description:
          error instanceof Error
            ? error.message
            : "Please try sending the invoice again.",
      });
    } finally {
      setIsSending(false);
    }
  }

  async function downloadPdf() {
    const token = getAuthSession();
    if (!token) {
      notify({
        tone: "error",
        title: "Sign in required",
        description:
          "Your session has expired. Sign in again to download this invoice.",
      });
      return;
    }
    if (!API_URL) {
      notify({
        tone: "error",
        title: "Download unavailable",
        description: "The invoice service is not configured.",
      });
      return;
    }

    setIsDownloading(true);
    try {
      const response = await fetch(
        `${API_URL}/invoices/${encodeURIComponent(invoice.id)}/pdf`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        },
      );
      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new Error(
          errorBody?.message || `Request failed (${response.status})`,
        );
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.toLowerCase().includes("application/pdf")) {
        throw new Error("The invoice service did not return a PDF file.");
      }

      const objectUrl = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `invoice-${invoice.invRef || invoice.id}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      notify({
        tone: "success",
        title: "Invoice downloaded",
        description: `${invoice.invRef || "Invoice"} PDF is ready.`,
      });
    } catch (error) {
      notify({
        tone: "error",
        title: "PDF download failed",
        description:
          error instanceof Error
            ? error.message
            : "Couldn't download this invoice. Please try again.",
      });
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={downloadPdf}
        disabled={isDownloading}
        className="inline-flex items-center gap-2 border border-border px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary/5 disabled:cursor-wait disabled:opacity-60"
      >
        <Download size={14} />
        {isDownloading ? "Preparing PDF…" : "Download PDF"}
      </button>
      <button
        type="button"
        onClick={copyPublicLink}
        className="inline-flex items-center gap-2 border border-border px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/5"
      >
        {hasCopied ? <Check size={14} /> : <Copy size={14} />}
        {hasCopied ? "Link copied" : "Copy link"}
      </button>
      <button
        type="button"
        onClick={sendToClient}
        disabled={isSending || hasSent}
        className="inline-flex items-center gap-2 bg-primary px-3 py-2 text-xs font-semibold text-secondary transition-colors hover:bg-primary/85 disabled:cursor-wait disabled:opacity-60"
      >
        <Send size={14} />
        {isSending ? "Sending…" : hasSent ? "Sent to client" : "Send to client"}
      </button>
      {canManage ? (
        <>
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-2 border border-border px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/5"
          >
            <Pencil size={14} /> Edit
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex items-center gap-2 border border-red-400/25 px-3 py-2 text-xs font-semibold text-red-300 transition-colors hover:bg-red-400/10"
          >
            <Trash2 size={14} /> Delete
          </button>
        </>
      ) : (
        <span className="border border-border px-3 py-2 text-[11px] text-muted">
          Editing and deletion are locked after payment
        </span>
      )}
    </div>
  );
}
