import { MoreHorizontal } from "lucide-react";

type Payment = {
  id: string;
  client: string;
  invoice: string;
  date: string;
  method: string;
  amount: string;
  status: string;
  statusClass: string;
};

function PaymentTable({ payments }: { payments: Payment[] }) {
  return (
    <section className="mt-4 overflow-hidden rounded-sm border border-border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-190 table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[12%]" />
            <col className="w-[18%]" />
            <col className="w-[13%]" />
            <col className="w-[15%]" />
            <col className="w-[17%]" />
            <col className="w-[13%]" />
            <col className="w-[8%]" />
            <col className="w-[4%]" />
          </colgroup>
          <thead className="border-b border-border bg-white/2 text-[10px] font-bold uppercase tracking-wider text-muted">
            <tr>
              <th className="th">ID</th>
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
            {payments.map((payment) => (
              <tr
                key={payment.id}
                className="transition-colors hover:bg-white/2.5"
              >
                <td className="px-5 py-4 font-mono text-xs font-medium text-[#c9a96e]">
                  {payment.id}
                </td>
                <td className="px-5 py-4 font-medium text-white">
                  {payment.client}
                </td>
                <td className="px-5 py-4 font-mono text-xs text-muted">
                  {payment.invoice}
                </td>
                <td className="px-5 py-4 text-xs text-muted">{payment.date}</td>
                <td className="px-5 py-4 text-xs text-muted">
                  {payment.method}
                </td>
                <td className="px-5 py-4 text-right font-medium text-white">
                  {payment.amount}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${payment.statusClass}`}
                  >
                    {payment.status}
                  </span>
                </td>
                <td className="px-3 py-4 text-center">
                  <button
                    className="rounded p-1 text-muted transition-colors hover:bg-white/5 hover:text-white"
                    aria-label={`Actions for ${payment.id}`}
                  >
                    <MoreHorizontal size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default PaymentTable;
