"use client";

import Link from "next/link";
import { ArrowLeft, Check, FileText, Send } from "lucide-react";
import { clients } from "../../data/clients";
import PreviewCreatingInvoice from "@/app/components/previewCreatingInvoice";
import InvoiceTerm from "@/app/components/invoiceTerm";
import InvoiceLineItem from "@/app/components/invoiceLineItem";
import { useMemo, useState } from "react";
import { LineItem } from "@/app/types/types";

export default function NewInvoicePage() {
  const [invoiceNumber, setInvoiceNumber] = useState("INV-1048");
  const [reference, setReference] = useState("");
  const [issueDate, setIssueDate] = useState("2026-08-27");
  const [dueDate, setDueDate] = useState("2026-09-10");
  const [isSent, setIsSent] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [notes, setNotes] = useState("Thank you for your choosing us.");
  const [items, setItems] = useState<LineItem[]>([
    {
      id: 1,
      description: "Brand strategy & visual identity",
      quantity: 1,
      rate: 2400,
    },
    {
      id: 2,
      description: "Website design — homepage and key pages",
      quantity: 1,
      rate: 1800,
    },
  ]);
  const [recipient, setRecipient] = useState({
    name: "Ava Okafor",
    email: "ava@okaforstudio.com",
    location: "Lagos, Nigeria",
  });

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.quantity * item.rate, 0),
    [items],
  );

  const loadClientDetails = (clientId: string) => {
    const client = clients.find(
      (currentClient) => String(currentClient.id) === clientId,
    );
    if (client) {
      setRecipient({
        name: client.name,
        email: client.email,
        location: client.location,
      });
    }
  };

  const discountAmount = subtotal * (discount / 100);
  const taxAmount = (subtotal - discountAmount) * (tax / 100);
  const total = subtotal - discountAmount + taxAmount;

  return (
    <div className="dashboard-scrollbar flex-1 overflow-auto bg-main p-4 font-grotesk">
      <div className="mx-auto max-w-360 py-4 sm:py-6">
        <div className="mb-7 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Link
              href="/Invoices"
              className="mt-1 rounded-md border border-border p-2 text-muted transition hover:border-white/20 hover:bg-white/5 hover:text-white"
              aria-label="Back to invoices"
            >
              <ArrowLeft size={17} />
            </Link>
            <div>
              <p className="font-unbounded text-[10px] font-bold uppercase tracking-wider text-sky-400">
                Billing
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                New invoice
              </h1>
              <p className="mt-1 text-sm text-muted">
                Create it once, then send it when it looks right.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
              <Check size={14} className="text-primary" /> Changes saved
            </span>
            <button
              onClick={() => setIsSent(true)}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-secondary transition hover:bg-primary/85"
            >
              <Send size={15} /> {isSent ? "Invoice sent" : "Review & send"}
            </button>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(440px,0.85fr)]">
          <section className="space-y-5">
            <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold">Invoice details</h2>
                  <p className="mt-1 text-xs text-muted">
                    The essentials your client needs to pay you.
                  </p>
                </div>
                <FileText size={19} className="text-muted" />
              </div>
              <div className="mb-5 rounded-md border border-border bg-secondary/40 p-4">
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">Bill to</p>
                    <p className="mt-0.5 text-xs text-muted">
                      Enter the recipient now, or load details from an existing
                      client.
                    </p>
                  </div>
                  <select
                    onChange={(event) => loadClientDetails(event.target.value)}
                    defaultValue=""
                    className="rounded-md border border-border bg-secondary px-3 py-2 text-xs text-white outline-none focus:border-primary/70"
                  >
                    <option value="" disabled>
                      Load saved client
                    </option>
                    {clients.map((client) => (
                      <option value={client.id} key={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className="label">Recipient or business name</span>
                    <input
                      value={recipient.name}
                      onChange={(event) =>
                        setRecipient((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                      className="input"
                      placeholder="e.g. Etonam Mensah"
                    />
                  </label>
                  <label>
                    <span className="label">
                      Email{" "}
                      <span className="normal-case font-normal text-muted/70">
                        (optional)
                      </span>
                    </span>
                    <input
                      type="email"
                      value={recipient.email}
                      onChange={(event) =>
                        setRecipient((current) => ({
                          ...current,
                          email: event.target.value,
                        }))
                      }
                      className="input"
                      placeholder="client@company.com"
                    />
                  </label>
                  <label className="sm:col-span-2">
                    <span className="label">
                      Address or location{" "}
                      <span className="normal-case font-normal text-muted/70">
                        (optional)
                      </span>
                    </span>
                    <input
                      value={recipient.location}
                      onChange={(event) =>
                        setRecipient((current) => ({
                          ...current,
                          location: event.target.value,
                        }))
                      }
                      className="input"
                      placeholder="City, country or full billing address"
                    />
                  </label>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="label">Invoice number</span>
                  <input
                    value={invoiceNumber}
                    onChange={(event) => setInvoiceNumber(event.target.value)}
                    className="input"
                  />
                </label>
                <label>
                  <span className="label">
                    Reference{" "}
                    <span className="normal-case font-normal text-muted/70">
                      (optional)
                    </span>
                  </span>
                  <input
                    value={reference}
                    onChange={(event) => setReference(event.target.value)}
                    className="input"
                    placeholder="PO number or project code"
                  />
                </label>
                <label>
                  <span className="label">Issue date</span>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(event) => setIssueDate(event.target.value)}
                    className="input"
                  />
                </label>
                <label>
                  <span className="label">Due date</span>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(event) => setDueDate(event.target.value)}
                    className="input"
                  />
                </label>
              </div>
            </div>

            <InvoiceLineItem
              setDiscount={setDiscount}
              setTax={setTax}
              setItems={setItems}
              tax={tax}
              discount={discount}
              items={items}
            />
            <InvoiceTerm notes={notes} setNotes={setNotes} />
          </section>

          <PreviewCreatingInvoice
            invoiceNumber={invoiceNumber}
            issueDate={issueDate}
            recipient={recipient}
            dueDate={dueDate}
            reference={reference}
            total={total}
            items={items}
            subtotal={subtotal}
            discount={discount}
            discountAmount={discountAmount}
            tax={tax}
            taxAmount={taxAmount}
            notes={notes}
          />
        </div>
      </div>
    </div>
  );
}
