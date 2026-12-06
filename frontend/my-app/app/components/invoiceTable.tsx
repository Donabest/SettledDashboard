"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Eye, Loader, Pencil, Trash2 } from "lucide-react";
import { useGetAllInvoice } from "../Invoices/useInvoice";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "../lib/utils";
import { useSearchParams } from "next/navigation";
import { formatMoney, initials } from "../utils/format";
import { avatarColor } from "../utils/avatarColorPalette";
import NavigationButton from "./navigationButtons";
import { deleteInvoice } from "../services/invoiceApi";
import { useActionFeedback } from "../context/actionFeedback";
import type { invoiceType } from "../types/invoiceType";
import TableRowActionMenu from "./tableRowActionMenu";

function InvoiceRowActions({ invoice }: { invoice: invoiceType }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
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
    <>
      <TableRowActionMenu
        label={`invoice ${invoiceLabel}`}
        actions={[
          {
            label: "View invoice",
            icon: Eye,
            onSelect: () =>
              router.push(`/Invoices/${encodeURIComponent(invoice.id)}`),
          },
          {
            label: "Edit invoice",
            icon: Pencil,
            disabled: !canManage,
            onSelect: () =>
              router.push(`/Invoices/${encodeURIComponent(invoice.id)}?edit=1`),
          },
          {
            label: "Delete invoice",
            icon: Trash2,
            variant: "danger",
            disabled: !canManage,
            onSelect: () => setIsConfirmOpen(true),
          },
        ]}
        disabledMessage={
          canManage ? undefined : "Paid invoices can?t be edited or deleted."
        }
      />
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
                    schedule. This can?t be undone.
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
                    {isDeleting ? "Deleting?" : "Delete invoice"}
                  </button>
                </div>
              </section>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
type InvoiceTableProps = {
  title: string;
  description: string;
  showViewAll?: boolean;
  enableMobileCards?: boolean;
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
  enableMobileCards = false,
  className = "",
}: InvoiceTableProps) {
  const limit = 10;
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
      <div
        className={cn(
          "flex items-center justify-between border-b border-border py-4",
          enableMobileCards ? "gap-3 px-4 sm:gap-4 sm:px-5" : "gap-4 px-5",
        )}
      >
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
      {enableMobileCards && (
        <div className="space-y-1.5 p-2 md:hidden">
          {isLoading ? (
            <div className="grid min-h-36 place-items-center text-white">
              <Loader className="animate-spin" />
            </div>
          ) : error ? (
            <p className="py-10 text-center text-sm text-red-400">
              Couldn&apos;t load invoices. {error.message}
            </p>
          ) : invoices.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">
              No invoices yet. Create your first one to see it here.
            </p>
          ) : (
            invoices.map((invoice) => {
              return (
                <article
                  key={invoice.id}
                  className={cn(
                    "border border-border p-3 transition-colors",
                    isFetching && "opacity-60",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/Invoices/${encodeURIComponent(invoice.id)}`}
                        className="inline-flex max-w-full truncate border border-border/80 bg-main/40 px-2 py-1 font-mono text-[11px] font-medium text-white/90"
                      >
                        {invoice.invRef ||
                          `${invoice.businessSnapshot.invoicePrefix}${invoice.businessSnapshot.invoiceNumber}`}
                      </Link>
                      <div className="mt-3 flex min-w-0 items-center gap-2.5">
                        <span
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ring-1 ring-inset",
                            avatarColor(invoice.clientId),
                          )}
                        >
                          {initials(invoice.clientSnapshot.name)}
                        </span>
                        <span className="truncate text-sm font-medium text-white">
                          {invoice.clientSnapshot.name}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-[9px] font-semibold ring-1 ring-inset ${statusStyles[invoice.status] ?? "bg-white/5 text-muted ring-white/10"}`}
                      >
                        {invoice.status.replaceAll("_", " ")}
                      </span>
                      <InvoiceRowActions invoice={invoice} />
                    </div>
                  </div>
                  <div className="mt-3 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-wide text-muted">
                        Amount
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {formatMoney(
                          invoice.total,
                          invoice.businessSnapshot.currency,
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-medium uppercase tracking-wide text-muted">
                        Due date
                      </p>
                      <p className="mt-1 text-xs text-white/80">
                        {new Date(invoice.dueDate).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "Africa/Lagos",
                        })}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}
      <div
        className={cn(
          "overflow-x-auto",
          enableMobileCards && "hidden md:block",
        )}
      >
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
                      href={`/Invoices/${encodeURIComponent(invoice.id)}`}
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
