"use client";
import { useCallback, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Eye,
  Loader,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { useGetAllInvoice } from "../Invoices/useInvoice";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "../lib/utils";
import { useSearchParams } from "next/navigation";
import { formatMoney, initials } from "../utils/format";
import { avatarColor } from "../utils/avatarColorPalette";
import NavigationButton from "./navigationButtons";
import { useClickOutside } from "../hooks/useClickOutside";
import { deleteInvoice } from "../services/invoiceApi";
import { useActionFeedback } from "../context/actionFeedback";
import type { invoiceType } from "../types/invoiceType";

function InvoiceRowActions({ invoice }: { invoice: invoiceType }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const [isOpen, setIsOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const closeMenu = useCallback(() => setIsOpen(false), []);
  const menuRef = useClickOutside(closeMenu, isOpen);
  const canManage =
    invoice.status !== "PAID" && invoice.status !== "PARTIALLY_PAID";
  const invoiceLabel =
    invoice.invRef ||
    `${invoice.businessSnapshot.invoicePrefix}${invoice.businessSnapshot.invoiceNumber}`;

  async function confirmDelete() {
    setIsDeleting(true);
    try {
      await deleteInvoice(invoice.id);
      await queryClient.invalidateQueries({ queryKey: ["invoices"] });
      setIsConfirmOpen(false);
      notify({
        tone: "success",
        title: "Invoice deleted",
        description: `${invoiceLabel} was removed.`,
      });
    } catch (error) {
      notify({
        tone: "error",
        title: "Couldn't delete invoice",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div ref={menuRef} className="relative inline-flex justify-center">
      <button
        type="button"
        aria-label={`Actions for invoice ${invoiceLabel}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex h-8 w-8 items-center justify-center border border-transparent text-muted transition-colors hover:border-border hover:bg-white/5 hover:text-white"
      >
        <MoreHorizontal size={17} />
      </button>
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-9 z-30 w-48 border border-border bg-card p-1 shadow-xl"
        >
          <Link
            role="menuitem"
            href={`/Invoices/${encodeURIComponent(invoice.id)}`}
            onClick={closeMenu}
            className="flex items-center gap-2.5 px-3 py-2 text-left text-xs text-white/85 hover:bg-white/5 hover:text-white"
          >
            <Eye size={14} className="text-muted" /> View invoice
          </Link>
          <button
            type="button"
            role="menuitem"
            disabled={!canManage}
            onClick={() => {
              closeMenu();
              router.push(`/Invoices/${encodeURIComponent(invoice.id)}?edit=1`);
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-white/85 hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Pencil size={14} className="text-muted" /> Edit invoice
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={!canManage}
            onClick={() => {
              closeMenu();
              setIsConfirmOpen(true);
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-red-300 hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 size={14} /> Delete invoice
          </button>
          {!canManage && (
            <p className="border-t border-border px-3 py-2 text-[10px] leading-4 text-muted">
              Paid invoices can’t be edited or deleted.
            </p>
          )}
        </div>
      )}
      {isConfirmOpen && typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/70 p-4">
              <section
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={`delete-invoice-${invoice.id}`}
                className="w-full max-w-md border border-border bg-card"
              >
                <div className="border-b border-border px-5 py-4">
                  <h2
                    id={`delete-invoice-${invoice.id}`}
                    className="text-base font-semibold text-white"
                  >
                    Delete invoice {invoiceLabel}?
                  </h2>
                  <p className="mt-2 text-xs leading-5 text-muted">
                    This permanently removes the invoice and its payment
                    schedule. This can’t be undone.
                  </p>
                </div>
                <div className="flex justify-end gap-2 p-5">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setIsConfirmOpen(false)}
                    className="border border-border px-3 py-2 text-xs font-semibold text-muted hover:bg-white/5 disabled:opacity-50"
                  >
                    Keep invoice
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={confirmDelete}
                    className="bg-red-500 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {isDeleting ? "Deleting…" : "Delete invoice"}
                  </button>
                </div>
              </section>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
type InvoiceTableProps = {
  title: string;
  description: string;
  showViewAll?: boolean;
  className?: string;
};

const statusStyles: Record<string, string> = {
  PAID: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
  UNPAID: "bg-amber-400/10 text-amber-300 ring-amber-400/30",
  PARTIALLY_PAID: "bg-sky-500/10 text-sky-300 ring-sky-500/30",
};

function InvoiceTable({
  title,
  description,
  showViewAll = false,
  className = "",
}: InvoiceTableProps) {
  const limit = 8;
  const searchParams = useSearchParams();

  const page = Number(searchParams.get("page") ?? 1);
  const status = searchParams.get("status") ?? "";
  const search = searchParams.get("search") ?? "";
  const sort = searchParams.get("sort") ?? "";

  const { getAllInvoices, isLoading, error, isFetching } = useGetAllInvoice({
    page,
    limit,
    status,
    search,
    sort,
  });

  const Allinvoices = getAllInvoices?.data?.invoices ?? [];
  const recentsInvoice = Allinvoices.slice(0, 5);
  const invoices = showViewAll ? recentsInvoice : Allinvoices;
  const meta = getAllInvoices?.meta;

  return (
    <section
      className={`${className} overflow-hidden rounded-sm border border-border bg-card`}
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          <p className="mt-1 text-xs text-muted">{description}</p>
        </div>
        {showViewAll && (
          <button>
            <Link
              href="/Invoices"
              className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary transition-colors cursor-pointer hover:text-primary/80"
            >
              View all <ArrowUpRight size={14} />
            </Link>
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        {isLoading ? (
          <div className="grid place-items-center py-16 text-white">
            <Loader className="animate-spin" />
          </div>
        ) : error ? (
          <p className="py-16 text-center text-sm text-red-400">
            Couldn&apos;t load invoices. {error.message}
          </p>
        ) : invoices.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted">
            No invoices yet. Create your first one to see it here.
          </p>
        ) : (
          <table
            className={cn(
              "w-full min-w-170 table-fixed text-left text-sm",
              isFetching && "opacity-60",
            )}
          >
            <colgroup>
              <col className="w-[20%]" />
              <col className="w-[20%]" />
              <col className="w-[20%]" />
              <col className="w-[20%]" />
              <col className="w-[15%]" />
              <col className="w-[5%]" />
            </colgroup>
            <thead className="border-b border-border bg-white/2 text-[10px] font-bold uppercase tracking-wider text-muted">
              <tr>
                <th className="th">Invoice</th>
                <th className="th">Client</th>
                <th className="px-5 py-3 text-right text-[9px] font-unbounded">
                  Amount
                </th>
                <th className="th">Due date</th>
                <th className="th">Status</th>
                <th className="px-3 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {(invoices ?? []).map((invoice) => (
                <tr
                  key={invoice.id}
                  className="transition-colors hover:bg-white/2.5"
                >
                  <td className="px-5 py-4">
                    <Link
                      href={`/Invoices/${invoice.id}`}
                      className="inline-flex border border-border bg-secondary px-2 py-1 font-mono text-[11px] font-medium text-white/80 transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      {invoice.invRef ||
                        `${invoice.businessSnapshot.invoicePrefix}${invoice.businessSnapshot.invoiceNumber}`}
                    </Link>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ring-1 ring-inset",
                          avatarColor(invoice.clientId),
                        )}
                      >
                        {initials(invoice.clientSnapshot.name)}
                      </span>
                      <span className="truncate font-medium text-white">
                        {invoice.clientSnapshot.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right font-medium text-white">
                    {formatMoney(
                      invoice.total,
                      invoice.businessSnapshot.currency,
                    )}
                  </td>
                  <td className="px-5 py-4 text-xs text-muted">
                    {new Date(invoice.dueDate).toDateString()}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${statusStyles[invoice.status] ?? ""}`}
                    >
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <InvoiceRowActions invoice={invoice} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <NavigationButton
          meta={meta}
          showViewAll={showViewAll}
          page={page}
          isFetching={isFetching}
          path="invoices"
        />
      </div>
    </section>
  );
}

export default InvoiceTable;
