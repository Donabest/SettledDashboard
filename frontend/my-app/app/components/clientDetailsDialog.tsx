"use client";

import { useCallback } from "react";
import {
  Banknote,
  FileText,
  Globe2,
  Mail,
  MapPin,
  Phone,
  UserRound,
  X,
} from "lucide-react";
import { useClickOutside } from "../hooks/useClickOutside";
import { avatarColor } from "../utils/avatarColorPalette";
import { formatMoney, initials } from "../utils/format";
import { cn } from "../lib/utils";
import type { clientType } from "../types/clientType";

export default function ClientDetailsDialog({
  client,
  onClose,
  onEdit,
}: {
  client: clientType;
  onClose: () => void;
  onEdit: () => void;
}) {
  const closeFromOutside = useCallback(() => onClose(), [onClose]);
  const dialogRef = useClickOutside(closeFromOutside);

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-[2px]">
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-details-title"
        className="my-auto w-full max-w-xl border border-border bg-card"
      >
        <header className="flex items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-full text-xs font-bold text-white",
                avatarColor(client.id),
              )}
            >
              {initials(client.name)}
            </span>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                Client details
              </p>
              <h2
                id="client-details-title"
                className="mt-1 text-lg font-semibold text-white"
              >
                {client.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close client details"
            className="p-1.5 text-muted hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>
        </header>

        <div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_180px] sm:p-6">
          <div>
            <h3 className="mb-3 text-[10px] font-bold uppercase tracking-wider text-muted">
              Contact information
            </h3>
            <div className="space-y-3">
              <DetailRow icon={Mail} label="Email" value={client.email} />
              <DetailRow icon={Phone} label="Phone" value={client.phone} />
              <DetailRow icon={MapPin} label="Address" value={client.address} />
              <DetailRow
                icon={Globe2}
                label="City and country"
                value={[client.city, client.country].filter(Boolean).join(", ")}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
            <SummaryCard
              icon={Banknote}
              label="Total billed"
              value={formatMoney(client.totalBilled, "NGN")}
            />
            <SummaryCard
              icon={FileText}
              label="Invoices"
              value={String(client.invoiceCount)}
            />
          </div>
        </div>

        <footer className="flex justify-end gap-2 border-t border-border p-5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="border border-border px-4 py-2 text-xs font-semibold text-muted hover:bg-white/5 hover:text-white"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-2 bg-primary px-4 py-2 text-xs font-semibold text-secondary hover:bg-primary/85"
          >
            <UserRound size={14} /> Edit client
          </button>
        </footer>
      </section>
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-border/70 pb-3 last:border-0 last:pb-0">
      <Icon size={15} className="mt-0.5 shrink-0 text-muted" />
      <div className="min-w-0">
        <p className="text-[9px] font-semibold uppercase tracking-wider text-muted">
          {label}
        </p>
        <p className="mt-1 wrap-break-words text-xs text-white/90">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="border border-border bg-secondary/40 p-3">
      <Icon size={15} className="text-muted" />
      <p className="mt-3 text-[9px] font-semibold uppercase tracking-wider text-muted">
        {label}
      </p>
      <p className="mt-1 wrap-break-words text-sm font-semibold text-white">
        {value}
      </p>
    </div>
  );
}
