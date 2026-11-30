"use client";

import { useCallback, useState } from "react";
import { Check, ChevronDown, FileText, Loader, Search, X } from "lucide-react";
import { useClickOutside } from "../hooks/useClickOutside";
import { formatMoney } from "../utils/format";
import type { PaymentInvoiceOption } from "../services/paymentApi";

export default function PaymentInvoicePicker({
  invoices,
  selectedInvoice,
  isLoading,
  search,
  onSearch,
  onSelect,
  onClear,
}: {
  invoices: PaymentInvoiceOption[];
  selectedInvoice: PaymentInvoiceOption | null;
  isLoading: boolean;
  search: string;
  onSearch: (value: string) => void;
  onSelect: (invoice: PaymentInvoiceOption) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useClickOutside(close, open);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 border border-border bg-secondary px-3 py-3 text-left transition-colors hover:bg-white/5"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <FileText size={15} className="shrink-0 text-muted" />
          <span className="min-w-0">
            <span className="block truncate text-xs font-medium text-white">
              {selectedInvoice
                ? `${selectedInvoice.invRef || selectedInvoice.number} · ${selectedInvoice.title}`
                : "Choose an invoice"}
            </span>
            {selectedInvoice && (
              <span className="mt-1 block truncate text-[10px] text-muted">
                {selectedInvoice.clientSnapshot.name} ·{" "}
                {formatMoney(
                  selectedInvoice.total,
                  selectedInvoice.businessSnapshot.currency || "NGN",
                )}
              </span>
            )}
            {!selectedInvoice && (
              <span className="mt-1 block text-[10px] text-muted">
                Search by invoice, title, or client
              </span>
            )}
          </span>
        </span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1 border border-border bg-card shadow-xl">
          <label className="relative block border-b border-border p-2.5">
            <Search
              size={14}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              autoFocus
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Search invoices or clients..."
              aria-label="Search invoices"
              className="w-full border border-border bg-secondary py-2 pl-8 pr-3 text-xs text-white outline-none placeholder:text-muted focus:border-border focus:ring-0"
            />
          </label>

          {selectedInvoice && (
            <button
              type="button"
              onClick={() => {
                onClear();
                onSearch("");
                close();
              }}
              className="flex w-full items-center gap-2 border-b border-border px-3 py-2.5 text-left text-xs text-muted transition-colors hover:bg-white/5 hover:text-white"
            >
              <X size={13} /> Clear selected invoice
            </button>
          )}

          <div
            role="listbox"
            aria-label="Unpaid invoices"
            className="dashboard-scrollbar max-h-64 overflow-y-auto p-1"
          >
            {isLoading ? (
              <p className="flex items-center justify-center gap-2 px-3 py-5 text-xs text-muted">
                <Loader size={14} className="animate-spin" /> Searching invoices
              </p>
            ) : invoices.length === 0 ? (
              <p className="px-3 py-5 text-center text-xs text-muted">
                {search
                  ? "No matching unpaid invoices."
                  : "No unpaid invoices available."}
              </p>
            ) : (
              invoices.map((invoice) => {
                const isSelected = invoice.id === selectedInvoice?.id;
                return (
                  <button
                    key={invoice.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelect(invoice);
                      onSearch("");
                      close();
                    }}
                    className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-white/5 focus:bg-white/5 focus:outline-none"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-border bg-secondary text-muted">
                      <FileText size={14} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-xs font-medium text-white">
                          {invoice.invRef || invoice.number}
                        </span>
                        {invoice.splitPayment && (
                          <span className="shrink-0 border border-border px-1.5 py-0.5 text-[8px] uppercase tracking-wide text-muted">
                            Split
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block truncate text-[10px] text-muted">
                        {invoice.clientSnapshot.name} · {invoice.title}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-[10px] font-medium text-white">
                        {formatMoney(
                          invoice.total,
                          invoice.businessSnapshot.currency || "NGN",
                        )}
                      </span>
                      <span className="mt-1 block text-[9px] uppercase text-muted">
                        {invoice.status.replaceAll("_", " ")}
                      </span>
                    </span>
                    <Check
                      size={14}
                      className={`shrink-0 text-primary ${isSelected ? "opacity-100" : "opacity-0"}`}
                    />
                  </button>
                );
              })
            )}
          </div>
          <div className="flex items-center justify-between border-t border-border px-3 py-2 text-[10px] text-muted">
            <span>
              {invoices.length} eligible invoice
              {invoices.length === 1 ? "" : "s"}
            </span>
            <span>Choose one to continue</span>
          </div>
        </div>
      )}
    </div>
  );
}
