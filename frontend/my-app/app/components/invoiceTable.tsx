"use client";
import { ArrowUpRight, Loader, MoreHorizontal } from "lucide-react";
import { useGetAllInvoice } from "../Invoices/useInvoice";
import Link from "next/link";
import { cn } from "../lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const formatMoney = (amount: number | string, currency: string) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(
    Number(amount),
  );

function InvoiceTable({
  title,
  description,
  showViewAll = false,
  className = "",
}: InvoiceTableProps) {
  const limit = 8;
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const page = Number(searchParams.get("page") ?? 1);
  const status = searchParams.get("status") ?? "";
  const search = searchParams.get("search") ?? "";
  const sort = searchParams.get("sort") ?? "";

  function goToPage(next: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(next));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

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
              {invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="transition-colors cursor-pointer hover:bg-white/2.5"
                >
                  <td className="px-5 py-4 font-mono text-xs font-medium text-[#c9a96e]">
                    {invoice.businessSnapshot.invoicePrefix}
                    {invoice.businessSnapshot.invoiceNumber}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#8b909f] text-[9px] font-bold text-white">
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
                    <button
                      className="rounded p-1 text-muted transition-colors cursor-pointer hover:bg-white/5 hover:text-white"
                      aria-label={`Actions for ${invoice.id}`}
                    >
                      <MoreHorizontal size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {meta && !showViewAll && meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted">
            <span>
              Page {meta.page} of {meta.totalPages} · {meta.total} invoices
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1 || isFetching}
                className="border border-border px-3 py-1.5 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => goToPage(page + 1)}
                disabled={page >= meta.totalPages || isFetching}
                className="border border-border px-3 py-1.5 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default InvoiceTable;
