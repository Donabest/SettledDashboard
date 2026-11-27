"use client";

import Link from "next/link";
import { ArrowLeft, Check, FileText, Send } from "lucide-react";
import { clients } from "../../data/clients";
import PreviewCreatingInvoice from "@/app/components/previewCreatingInvoice";
import InvoiceLineItem from "@/app/components/invoiceLineItem";
import { useMemo, useState } from "react";
import {
  createInvoiceSchema,
  InvoiceInput,
  InvoiceOutput,
} from "@/app/lib/invoiceSchema";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateInvoice } from "./useCreateInvoice";
import InvoiceTerm from "@/app/components/invoiceTerm";

export default function NewInvoicePage() {
  const { createInvoice } = useCreateInvoice();
  const [isSent, setIsSent] = useState(false);

  const [recipient, setRecipient] = useState({
    name: "Ava Okafor",
    email: "ava@okaforstudio.com",
    location: "Lagos, Nigeria",
  });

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

  const form = useForm<InvoiceInput, unknown, InvoiceOutput>({
    resolver: zodResolver(createInvoiceSchema),
    defaultValues: {
      title: "",
      clientId: "",
      taxRate: 0,
      discount: 0,
      dueDate: "2026-08-27",
      notes: "Thank you for your choosing us.",
      items: [
        {
          description: "Brand strategy & visual identity",
          quantity: 1,
          unitPrice: 2400,
        },
        {
          description: "Website design — homepage and key pages",
          quantity: 1,
          unitPrice: 1800,
        },
      ],
      invRef: "INV-1048",
    },
  });

  const {
    handleSubmit,
    register,
    control,
    formState: { isSubmitting, errors },
  } = form;

  const items = useWatch({ control, name: "items" });
  const tax = useWatch({ control, name: "taxRate" });
  const discount = useWatch({ control, name: "discount" });
  const notes = useWatch({ control, name: "notes" });
  const dueDate = useWatch({ control, name: "dueDate" });
  const invoiceNumber = useWatch({ control, name: "invRef" });
  const subtotal = useMemo(
    () =>
      (items ?? []).reduce(
        (sum, i) => sum + (i.quantity || 0) * (i.unitPrice || 0),
        0,
      ),
    [items],
  );

  const discountAmount = subtotal * ((discount || 0) / 100);
  const taxAmount = (subtotal - discountAmount) * ((tax || 0) / 100);
  const total = subtotal - discountAmount + taxAmount;

  const [serverError, setServerError] = useState("");

  const onSubmit = handleSubmit(
    async (data) => {
      setServerError("");
      try {
        await createInvoice(data);
      } catch (err) {
        setServerError(
          err instanceof Error ? err.message : "Couldn't create the invoice.",
        );
        console.log(serverError);
      }
    },
    (errors) => console.log("Validation failed:", errors),
  );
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
          <FormProvider {...form}>
            <form onSubmit={onSubmit} className="space-y-5">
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
                      <p className="text-sm font-semibold text-white">
                        Bill to
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        Enter the recipient now, or load details from an
                        existing client.
                      </p>
                    </div>
                    <select
                      onChange={(event) =>
                        loadClientDetails(event.target.value)
                      }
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
                      defaultValue={invoiceNumber}
                      className="input"
                      {...register("invRef")}
                    />
                  </label>
                  <label>
                    <span className="label">Due date</span>
                    <input
                      type="date"
                      defaultValue={dueDate}
                      className="input"
                      {...register("dueDate")}
                    />
                  </label>
                </div>
              </div>

              <InvoiceLineItem />
              <InvoiceTerm />

              <button
                type="submit"
                disabled={isSubmitting}
                className=" bg-primary px-6 py-1 cursor-pointer "
              >
                {isSubmitting ? "creating" : "create invoice"}
              </button>
            </form>
          </FormProvider>

          <PreviewCreatingInvoice
            invoiceNumber={invoiceNumber}
            recipient={recipient}
            dueDate={dueDate}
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
