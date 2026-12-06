import { Eye } from "lucide-react";
import { avatarColor } from "../utils/avatarColorPalette";
import { formatMoney, initials } from "../utils/format";
import { cn } from "../lib/utils";
import TableRowActionMenu from "./tableRowActionMenu";
import type { PaymentRecord } from "../services/paymentApi";

const statusStyles: Record<PaymentRecord["status"], string> = {
  SUCCESS: "bg-primary/10 text-primary ring-primary/20",
  PENDING: "bg-amber-400/10 text-amber-300 ring-amber-400/20",
  FAILED: "bg-red-500/10 text-red-400 ring-red-500/20",
};

function paymentDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

function PaymentTable({
  payments,
  onView,
}: {
  payments: PaymentRecord[];
  onView: (payment: PaymentRecord) => void;
}) {
  return (
    <section className="mt-4 overflow-hidden border border-border bg-card">
      <div className="space-y-2 p-2 md:hidden">
        {payments.map((payment) => {
          const clientName = payment.invoice.clientSnapshot.name;
          const currency = payment.invoice.businessSnapshot.currency || "NGN";
          return (
            <article key={payment.id} className="border border-border p-3">
              <div className="flex items-start justify-between gap-3">
                <span
                  className="block max-w-44 truncate border border-border bg-main/40 px-2 py-1 font-mono text-[10px] text-white/85"
                  title={payment.reference}
                >
                  {payment.reference}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`inline-flex px-2 py-1 text-[9px] font-semibold uppercase ring-1 ring-inset ${statusStyles[payment.status]}`}
                  >
                    {payment.status}
                  </span>
                  <TableRowActionMenu
                    label={`payment ${payment.reference}`}
                    actions={[
                      {
                        label: "View payment",
                        icon: Eye,
                        onSelect: () => onView(payment),
                      },
                    ]}
                  />
                </div>
              </div>

              <div className="mt-3 flex min-w-0 items-center gap-2.5">
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ring-1 ring-inset",
                    avatarColor(clientName),
                  )}
                >
                  {initials(clientName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {clientName}
                  </p>
                  <p className="truncate text-[11px] text-muted">
                    {payment.invoice.invRef || payment.invoice.number}
                    {payment.invoice.title ? ` · ${payment.invoice.title}` : ""}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[9px] font-medium uppercase tracking-wide text-muted">
                    Amount
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-white">
                    {formatMoney(payment.amount, currency)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-medium uppercase tracking-wide text-muted">
                    {(
                      payment.paymentMethod ||
                      payment.channel ||
                      "Method unavailable"
                    ).replaceAll("_", " ")}
                  </p>
                  <p className="mt-0.5 text-xs text-white/80">
                    {paymentDate(payment.createdAt)}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-190 table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[16%]" />
            <col className="w-[17%]" />
            <col className="w-[15%]" />
            <col className="w-[12%]" />
            <col className="w-[12%]" />
            <col className="w-[13%]" />
            <col className="w-[11%]" />
            <col className="w-[4%]" />
          </colgroup>
          <thead className="border-b border-border bg-white/2 text-[10px] font-bold uppercase tracking-wider text-muted">
            <tr>
              <th className="th">Reference</th>
              <th className="th">Client</th>
              <th className="th">Invoice</th>
              <th className="th">Date</th>
              <th className="th">Method</th>
              <th className="px-5 py-3 text-right font-unbounded text-[9px]">
                Amount
              </th>
              <th className="th">Status</th>
              <th className="px-3 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {payments.map((payment) => {
              const clientName = payment.invoice.clientSnapshot.name;
              const currency =
                payment.invoice.businessSnapshot.currency || "NGN";
              return (
                <tr
                  key={payment.id}
                  className="transition-colors hover:bg-white/2.5"
                >
                  <td className="px-5 py-4">
                    <span
                      className="inline-flex max-w-full truncate border border-border bg-secondary px-2 py-1 font-mono text-[10px] text-white/80"
                      title={payment.reference}
                    >
                      {payment.reference}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-medium text-white">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ring-1 ring-inset",
                          avatarColor(clientName),
                        )}
                      >
                        {initials(clientName)}
                      </span>
                      <span className="truncate">{clientName}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block truncate font-mono text-[11px] text-white/75">
                      {payment.invoice.invRef || payment.invoice.number}
                    </span>
                    <span className="mt-1 block truncate text-[10px] text-muted">
                      {payment.invoice.title}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-muted">
                    {paymentDate(payment.createdAt)}
                  </td>
                  <td className="px-5 py-4 text-xs text-muted">
                    {(
                      payment.paymentMethod ||
                      payment.channel ||
                      "—"
                    ).replaceAll("_", " ")}
                  </td>
                  <td className="px-5 py-4 text-right font-medium text-white">
                    {formatMoney(payment.amount, currency)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex px-2 py-1 text-[9px] font-semibold uppercase ring-1 ring-inset ${statusStyles[payment.status]}`}
                    >
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <TableRowActionMenu
                      label={`payment ${payment.reference}`}
                      actions={[
                        {
                          label: "View payment",
                          icon: Eye,
                          onSelect: () => onView(payment),
                        },
                      ]}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default PaymentTable;
