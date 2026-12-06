"use client";

import { Minus } from "lucide-react";
import { invoiceListItem } from "../types/types";
import { formatMoney } from "../utils/format";

type recipietType = { name: string; email: string; location: string };

type previewProp = {
  recipient: recipietType;
  dueDate: string;
  total: number;
  items: invoiceListItem[];
  subtotal: number;
  discount: number;
  discountAmount: number;
  currency: string;
  tax: number | undefined;
  taxAmount: number;
  notes: string | undefined;
  terms: string[];
  splitPayment: boolean;
  paymentSchedule: {
    percentage: number;
    description: string;
    dueDate: string;
  }[];
};

function PreviewCreatingInvoice({
  recipient,
  dueDate,
  total,
  items,
  subtotal,
  discount,
  discountAmount,
  currency,
  tax,
  taxAmount,
  notes,
  terms,
  splitPayment,
  paymentSchedule,
}: previewProp) {
  const scheduleRows = splitPayment
    ? paymentSchedule
    : [{ percentage: 100, description: "Full payment", dueDate }];

  return (
    <aside className="xl:sticky xl:top-0 xl:h-fit">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Live preview</h2>
          <p className="text-xs text-muted">
            Exactly what your client will see
          </p>
        </div>
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
          Draft
        </span>
      </div>
      <div className="overflow-hidden rounded-lg border border-border bg-[#f8fafc] text-slate-900 shadow-2xl shadow-black/25">
        <div className="flex items-end justify-between px-5 py-6 border-b-3 border-b-secondary  sm:px-8 sm:py-7">
          <div>
            <p className="font-unbounded text-xl font-bold tracking-wide">
              OFFGRID STUDIO
            </p>
          </div>
          <div className="text-right">
            <h3 className="text-xl font-semibold tracking-[0.16em]">INVOICE</h3>
            <p className="mt-2 text-xs">Assigned on save</p>
            <p className="mt-1 text-xs ">
              Issued{" "}
              {new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6 border-b border-slate-200 px-5 py-6 text-xs sm:px-8">
          <div>
            <p className="font-semibold uppercase tracking-wide text-slate-400 pb-1.5 border-b border-b-gray-200">
              Billed from
            </p>
            <p className="mt-2 text-sm font-semibold">Settled Studio</p>
            <p className="mt-1 leading-5 text-slate-500">
              Lagos, Nigeria
              <br />
              hello@settled.studio
            </p>
          </div>
          <div>
            <p className="font-semibold uppercase tracking-wide text-slate-400 pb-1.5 border-b border-b-gray-200">
              Billed to
            </p>
            <p className="mt-2 text-sm font-semibold">
              {recipient.name || "Recipient name"}
            </p>
            {(recipient.email || recipient.location) && (
              <p className="mt-1 leading-5 text-slate-500">
                {recipient.email}
                {recipient.email && recipient.location && <br />}
                {recipient.location}
              </p>
            )}
          </div>
        </div>
        <div className="px-5 py-6 sm:px-8">
          <div className="mb-5 grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="font-semibold uppercase tracking-wide text-slate-400">
                Due date
              </p>
              <p className="mt-1.5 font-semibold">
                {new Date(`${dueDate}T12:00:00`).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
          <div>
            <div className="grid grid-cols-[1fr_40px_85px] gap-2 bg-[#111111] px-3 py-3 text-[10px]  font-semibold uppercase tracking-wide text-white">
              <span># Description</span>
              <span className="text-center">Qty</span>
              <span className="text-right">Amount</span>
            </div>
            {items.map((item, i) => (
              <div
                key={i}
                className="grid grid-cols-[1fr_40px_85px] gap-2 border-b border-slate-200 px-3 py-3 text-xs"
              >
                <span className="pr-2 font-medium leading-5">
                  {item.description || "Untitled item"}
                </span>
                <span className="text-center text-slate-500">
                  {item.quantity}
                </span>
                <span className="text-right font-medium">
                  {formatMoney(item.quantity * item.unitPrice, currency)}
                </span>
              </div>
            ))}
          </div>
          <div className="ml-auto mt-5 w-full max-w-57.5 space-y-2 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>{formatMoney(subtotal, currency)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>Discount ({discount}%)</span>
                <span>−{formatMoney(discountAmount, currency)}</span>
              </div>
            )}
            {tax && tax > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>Tax ({tax}%)</span>
                <span>{formatMoney(taxAmount, currency)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-300 pt-3 text-base font-bold">
              <span>Total due</span>
              <span>{formatMoney(total, currency)}</span>
            </div>
          </div>
          <section className="mt-7 border border-slate-200 bg-white/70 p-3 sm:p-4">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-wide text-slate-700">
                  Agreed payment schedule
                </h4>
                <p className="mt-1 text-[9px] text-slate-400">
                  {splitPayment
                    ? `${paymentSchedule.reduce((sum, item) => sum + (Number(item.percentage) || 0), 0)}% split`
                    : "100% full payment"}
                </p>
              </div>
              <span className="border border-slate-200 px-2 py-1 text-[9px] font-semibold uppercase text-slate-500">
                {splitPayment ? "Milestones" : "One time"}
              </span>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_62px_74px_52px] gap-2 border-b border-slate-300 bg-[#111111] px-2 py-2 text-[8px] font-semibold uppercase tracking-wide text-white">
              <span>Milestone / phase</span>
              <span>Due date</span>
              <span className="text-right">Amount</span>
              <span className="text-right">Status</span>
            </div>
            {scheduleRows.length > 0 ? (
              scheduleRows.map((payment, index) => (
                <div
                  key={`${payment.description}-${index}`}
                  className="grid grid-cols-[minmax(0,1fr)_62px_74px_52px] gap-2 border-b border-slate-200 px-2 py-2.5 text-[9px] last:border-b-0"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-slate-800">
                      {payment.description || `Milestone ${index + 1}`}
                    </span>
                    <span className="mt-0.5 block text-slate-400">
                      {payment.percentage}% of invoice
                    </span>
                  </span>
                  <span className="text-slate-600">
                    {payment.dueDate
                      ? new Date(
                          `${payment.dueDate.slice(0, 10)}T12:00:00`,
                        ).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      : "Set date"}
                  </span>
                  <span className="text-right font-semibold text-slate-800">
                    {formatMoney(
                      (total * (Number(payment.percentage) || 0)) / 100,
                      currency,
                    )}
                  </span>
                  <span className="text-right text-slate-500">
                    {index === 0 ? "Pending" : "On hold"}
                  </span>
                </div>
              ))
            ) : (
              <p className="px-2 py-3 text-[9px] text-slate-400">
                Add at least two milestones to preview the split.
              </p>
            )}
          </section>
          {terms.length > 0 && (
            <div className="mt-7 border-t border-slate-200 pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Terms
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                {terms.map((term, i) => (
                  <li
                    key={`${term}-${i}`}
                    className="text-xs leading-5 text-slate-500"
                  >
                    {term}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {notes && (
            <div className="mt-5 border-t border-slate-200 pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Note to client
              </p>
              <p className="mt-2 whitespace-pre-line text-xs leading-5 text-slate-500">
                {notes}
              </p>
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-2 text-xs text-muted">
        <Minus size={14} /> Secure payment link included when sent{" "}
        <Minus size={14} />
      </div>
    </aside>
  );
}

export default PreviewCreatingInvoice;
