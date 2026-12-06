"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Hash,
  Mail,
  MapPin,
  UserPlus,
  UserRound,
} from "lucide-react";
import PreviewCreatingInvoice from "@/app/components/previewCreatingInvoice";
import InvoiceLineItem from "@/app/components/invoiceLineItem";
import { useEffect, useMemo, useState } from "react";
import {
  createInvoiceSchema,
  InvoiceInput,
  InvoiceOutput,
} from "@/app/lib/invoiceSchema";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateInvoice } from "./useCreateInvoice";
import InvoiceTerm from "@/app/components/invoiceTerm";
import { useClientOptions } from "@/app/hooks/useClientOption";
import ClientPicker from "@/app/components/clientPicker";
import InvoicePaymentSchedule from "@/app/components/invoicePaymentSchedule";
import ClientModal from "@/app/components/clientModal";
import type { ClientFormValues } from "@/app/components/clientModal";
import { useCreateClient } from "@/app/Clients/useCreateClient";
import type { createdClient } from "@/app/services/clientApi";
import { useUserSettings } from "@/app/Settings/useUserSettings";

export default function NewInvoicePage() {
  const router = useRouter();
  const { createInvoice } = useCreateInvoice();
  const { createClient, isCreating } = useCreateClient();
  const { clients, isLoading } = useClientOptions();
  const { settings } = useUserSettings();
  const [selectedClient, setSelectedClient] = useState<createdClient | null>(
    null,
  );
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [clientCreateError, setClientCreateError] = useState("");

  const form = useForm<InvoiceInput, unknown, InvoiceOutput>({
    resolver: zodResolver(createInvoiceSchema),
    defaultValues: {
      title: "",
      clientId: "",
      taxRate: 0,
      discount: 0,
      splitPayment: false,
      dueDate: "",
      notes: "",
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
    },
  });

  const {
    handleSubmit,
    register,
    setValue,
    clearErrors,
    control,
    getFieldState,
    formState: { isSubmitting },
  } = form;

  useEffect(() => {
    const dueDateDefault = new Date();
    dueDateDefault.setDate(
      dueDateDefault.getDate() + (settings?.defaultPaymentTermDays ?? 30),
    );
    if (!getFieldState("dueDate").isDirty) {
      setValue("dueDate", dueDateDefault.toISOString().slice(0, 10));
    }
    if (settings && !getFieldState("taxRate").isDirty) {
      setValue("taxRate", settings.defaultTaxRate);
    }
    if (settings && !getFieldState("notes").isDirty) {
      setValue("notes", settings.defaultNotes ?? "");
    }
  }, [getFieldState, setValue, settings]);

  const selectClient = (clientId: string) => {
    const client = clients.find(
      (currentClient) => currentClient.id === clientId,
    );
    if (!client) return;
    setSelectedClient(client);
    clearErrors("clientId");
    setValue("clientId", client.id, { shouldValidate: true });
  };

  const clearSelectedClient = () => {
    setSelectedClient(null);
    clearErrors("clientId");
    setValue("clientId", "");
  };

  const createClientForInvoice = async (values: ClientFormValues) => {
    setClientCreateError("");
    try {
      const response = await createClient(values);
      setSelectedClient(response.data);
      setValue("clientId", response.data.id, { shouldValidate: true });
      setIsClientModalOpen(false);
    } catch (err) {
      setClientCreateError(
        err instanceof Error ? err.message : "Couldn't create this client.",
      );
    }
  };

  const recipient = {
    name: selectedClient?.name ?? "",
    email: selectedClient?.email ?? "",
    location: selectedClient
      ? [
          selectedClient.address,
          [selectedClient.city, selectedClient.country]
            .filter(Boolean)
            .join(", "),
        ]
          .filter(Boolean)
          .join(", ")
      : "",
  };

  const items = useWatch({ control, name: "items" });
  const tax = useWatch({ control, name: "taxRate" });
  const discount = useWatch({ control, name: "discount" });
  const notes = useWatch({ control, name: "notes" });
  const formTerms = useWatch({ control, name: "terms" });
  const splitPayment = useWatch({ control, name: "splitPayment" }) ?? false;
  const paymentSchedule = useWatch({ control, name: "paymentSchedule" }) ?? [];
  const dueDate = useWatch({ control, name: "dueDate" });
  const subtotal = useMemo(
    () =>
      (items ?? []).reduce(
        (sum, i) => sum + (i.quantity || 0) * (i.unitPrice || 0),
        0,
      ),
    [items],
  );

  const discountAmount = Number(discount) || 0;
  const taxAmount = subtotal * ((Number(tax) || 0) / 100);
  const total = subtotal + taxAmount - discountAmount;
  const previewTerms = (formTerms ?? [])
    .map((term) => term.text.trim())
    .filter(Boolean);
  const paymentScheduleTotal = paymentSchedule.reduce(
    (sum, payment) => sum + (Number(payment.percentage) || 0),
    0,
  );
  const isSplitScheduleValid =
    !splitPayment ||
    (paymentSchedule.length >= 2 &&
      paymentScheduleTotal === 100 &&
      paymentSchedule.every(
        (payment) =>
          Number.isInteger(payment.percentage) &&
          payment.percentage >= 1 &&
          payment.percentage <= 100 &&
          payment.description.trim().length > 0 &&
          payment.dueDate.length > 0,
      ));
  const [serverError, setServerError] = useState("");

  const onSubmit = handleSubmit(
    async (data) => {
      setServerError("");
      try {
        const response = await createInvoice({
          ...data,
          terms: data.terms?.map((term) => term.text),
          paymentSchedule: data.splitPayment ? data.paymentSchedule : undefined,
        });
        router.push(`/Invoices/${encodeURIComponent(response.invoices.id)}`);
      } catch (err) {
        setServerError(
          err instanceof Error ? err.message : "Couldn't create the invoice.",
        );
      }
    },
    (errors) => console.log("Validation failed:", errors),
  );
  return (
    <div className="dashboard-scrollbar min-w-0 flex-1 overflow-auto bg-main p-3 font-grotesk sm:p-4">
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
                Create the invoice, review its PDF, then send it from the
                invoice page.
              </p>
            </div>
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
                        Choose a saved client or create one to continue.
                      </p>
                    </div>
                    <ClientPicker
                      clients={clients}
                      isLoading={isLoading}
                      onSelect={selectClient}
                      onClear={clearSelectedClient}
                      selectedClientId={selectedClient?.id}
                      selectedClientName={selectedClient?.name}
                    />
                  </div>
                  <input type="hidden" {...register("clientId")} />
                  {selectedClient ? (
                    <div className="flex items-start gap-3 border border-border bg-card p-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-border bg-secondary text-muted">
                        <UserRound size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {selectedClient.name}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted">
                          <Mail size={13} /> {selectedClient.email}
                        </p>
                        {recipient.location && (
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                            <MapPin size={13} /> {recipient.location}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-start justify-between gap-3 border border-dashed border-border bg-card/50 p-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-sm font-medium text-white">
                          No client selected
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Create a client profile first. It will be linked to
                          this invoice.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setClientCreateError("");
                          setIsClientModalOpen(true);
                        }}
                        className="inline-flex shrink-0 items-center gap-2 border border-border px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/5"
                      >
                        <UserPlus size={14} /> Create new client
                      </button>
                    </div>
                  )}
                  {form.formState.errors.clientId && (
                    <p className="mt-2 text-xs text-red-400">
                      Select or create a client before creating the invoice.
                    </p>
                  )}
                </div>
                <label className="mb-4 block">
                  <span className="label">Invoice title</span>
                  <input
                    className="input"
                    placeholder="e.g. Brand identity project"
                    {...register("title")}
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <span className="label">Invoice number</span>
                    <div className="flex min-h-10 items-center gap-2 border border-border bg-secondary px-3 text-xs text-muted">
                      <Hash size={14} /> Generated automatically when saved
                    </div>
                  </div>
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

              <InvoiceLineItem
                currency={settings?.currency ?? "USD"}
                maxDiscount={subtotal + taxAmount}
              />
              <InvoicePaymentSchedule total={total} />
              <InvoiceTerm />

              {serverError && (
                <p
                  role="alert"
                  className="border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-400"
                >
                  {serverError}
                </p>
              )}
              <button
                type="submit"
                disabled={
                  isSubmitting || !selectedClient || !isSplitScheduleValid
                }
                className="bg-primary px-6 py-2 text-sm font-medium text-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "creating" : "create invoice"}
              </button>
            </form>
          </FormProvider>

          <PreviewCreatingInvoice
            recipient={recipient}
            dueDate={dueDate}
            total={total}
            items={items}
            subtotal={subtotal}
            discountAmount={discountAmount}
            currency={settings?.currency ?? "USD"}
            tax={tax}
            taxAmount={taxAmount}
            notes={notes}
            terms={previewTerms}
            splitPayment={splitPayment}
            paymentSchedule={paymentSchedule}
          />
        </div>
        <ClientModal
          open={isClientModalOpen}
          onClose={() => setIsClientModalOpen(false)}
          onSubmit={createClientForInvoice}
          isSubmitting={isCreating}
          error={clientCreateError}
        />
      </div>
    </div>
  );
}
