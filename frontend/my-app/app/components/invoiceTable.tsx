"use client";
import { ArrowUpRight, Loader } from "lucide-react";
import { useGetAllInvoice } from "../Invoices/useInvoice";
import Link from "next/link";
import { cn } from "../lib/utils";
import { useSearchParams } from "next/navigation";
import { formatMoney, initials } from "../utils/format";
import { avatarColor } from "../utils/avatarColorPalette";
import NavigationButton from "./navigationButtons";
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
                    <Link
                      href={`/Invoices/${invoice.id}`}
                      className="inline-flex p-1 text-muted transition-colors hover:bg-white/5 hover:text-white"
                      aria-label={`View invoice ${invoice.invRef || invoice.id}`}
                    >
                      <ArrowUpRight size={17} />
                    </Link>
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
