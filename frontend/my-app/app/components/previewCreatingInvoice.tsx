"use client";

import { Minus } from "lucide-react";
import { useCreateInvoice } from "../context/useCreateInvoice";

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    amount,
  );

function PreviewCreatingInvoice() {
  const {
    invoiceNumber,
    issueDate,
    recipient,
    dueDate,
    reference,
    total,
    items,
    subtotal,
    discount,
    discountAmount,
    tax,
    terms,
    taxAmount,
    notes,
    setTerms,
  } = useCreateInvoice();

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
            <p className="mt-2 text-xs ">{invoiceNumber || "DRAFT"}</p>
            <p className="mt-1 text-xs ">
              Issued{" "}
              {new Date(`${issueDate}T12:00:00`).toLocaleDateString("en-US", {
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
            <div>
              <p className="font-semibold uppercase tracking-wide text-slate-400">
                {reference ? "Reference" : "Invoice total"}
              </p>
              <p className="mt-1.5 font-semibold">
                {reference || formatMoney(total)}
              </p>
            </div>
          </div>
          <div>
            <div className="grid grid-cols-[1fr_40px_85px] gap-2 bg-[#111111] px-3 py-3 text-[10px]  font-semibold uppercase tracking-wide text-white">
              <span># Description</span>
              <span className="text-center">Qty</span>
              <span className="text-right">Amount</span>
            </div>
            {items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[1fr_40px_85px] gap-2 border-b border-slate-200 px-3 py-3 text-xs"
              >
                <span className="pr-2 font-medium leading-5">
                  {item.description || "Untitled item"}
                </span>
                <span className="text-center text-slate-500">
                  {item.quantity}
                </span>
                <span className="text-right font-medium">
                  {formatMoney(item.quantity * item.rate)}
                </span>
              </div>
            ))}
          </div>
          <div className="ml-auto mt-5 w-full max-w-57.5 space-y-2 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>{formatMoney(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>Discount ({discount}%)</span>
                <span>−{formatMoney(discountAmount)}</span>
              </div>
            )}
            {tax > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>Tax ({tax}%)</span>
                <span>{formatMoney(taxAmount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-300 pt-3 text-base font-bold">
              <span>Total due</span>
              <span>{formatMoney(total)}</span>
            </div>
          </div>
          {terms && (
            <div className="mt-7 border-t border-slate-200 pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Terms
              </p>
              {terms.map((term, index) => (
                <input
                  key={index}
                  value={term}
                  onChange={(e) => {
                    const updated = [...terms];
                    updated[index] = e.target.value;
                    setTerms(updated);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();

                      setTerms([...terms, ""]);
                    }
                  }}
                />
              ))}
              {/* <p className="mt-2 text-xs leading-5 text-slate-500">{terms}</p> */}
            </div>
          )}
          {notes && (
            <div className="text-center mt-10 border-t border-slate-200 pt-4">
              <p className="mt-2 text-xs leading-5 text-slate-500">{notes}</p>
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
