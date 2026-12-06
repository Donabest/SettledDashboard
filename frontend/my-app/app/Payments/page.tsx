"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Search } from "lucide-react";
import { useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import PageHeader from "../components/pageHeader";
import PaymentTable from "../components/paymentTable";
import PaymentDetailsDialog from "../components/paymentDetailsDialog";
import RecordPaymentDialog from "../components/recordPaymentDialog";
import NavigationButton from "../components/navigationButtons";
import { useActionFeedback } from "../context/actionFeedback";
import { recordPayment } from "../services/paymentApi";
import type { PaymentRecord } from "../services/paymentApi";
import { formatMoney } from "../utils/format";
import { usePayments } from "./usePayments";

const limit = 10;

function Page() {
  const [isRecordOpen, setIsRecordOpen] = useState(false);
  const [recordError, setRecordError] = useState("");
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(
    null,
  );
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const searchParams = useSearchParams();
  const pathName = usePathname();
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const page = Number(searchParams.get("page") ?? 1);
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "";
  const date = searchParams.get("date") ?? "";
  const { payments, meta, stats, isLoading, isFetching, error } = usePayments({
    page,
    limit,
    search,
    status: status as "PENDING" | "SUCCESS" | "FAILED" | undefined,
    date: date as "THIS_MONTH" | "LAST_MONTH" | undefined,
  });
  const recordMutation = useMutation({
    mutationFn: ({
      invoiceId,
      input,
      scheduleId,
    }: {
      invoiceId: string;
      input: Parameters<typeof recordPayment>[1];
      scheduleId?: string;
    }) => recordPayment(invoiceId, input, scheduleId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["payments"] });
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["invoice"] });
      void queryClient.invalidateQueries({
        queryKey: ["payment-invoice-options"],
      });
      notify({
        tone: "success",
        title: "Payment recorded",
        description: "The payment was added to the selected invoice.",
        actionLabel: "View payments",
        actionHref: "/Payments",
      });
      setIsRecordOpen(false);
      setRecordError("");
    },
  });

  function updateParams(update: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    update(params);
    params.set("page", "1");
    router.replace(`${pathName}?${params.toString()}`, { scroll: false });
  }

  function setSearchFilter(value: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const term = value.trim().slice(0, 50);
      updateParams((params) =>
        term.length >= 2 ? params.set("search", term) : params.delete("search"),
      );
    }, 400);
  }

  async function submitRecord(
    invoiceId: string,
    input: Parameters<typeof recordPayment>[1],
    scheduleId?: string,
  ) {
    setRecordError("");
    try {
      await recordMutation.mutateAsync({ invoiceId, input, scheduleId });
    } catch (cause) {
      setRecordError(
        cause instanceof Error
          ? cause.message
          : "Couldn’t record this payment.",
      );
    }
  }

  const cards = [
    {
      label: "Total received",
      value: formatMoney(stats?.totalReceived ?? 0, "NGN"),
      detail: `${stats?.successfulPayments ?? 0} successful payments`,
    },
    {
      label: "This month",
      value: formatMoney(stats?.receivedThisMonth ?? 0, "NGN"),
      detail: `${stats?.paymentsThisMonth ?? 0} payments received`,
    },
    {
      label: "Average payment",
      value: formatMoney(stats?.averagePayment ?? 0, "NGN"),
      detail: "Across successful payments",
    },
    {
      label: "Largest payment",
      value: formatMoney(stats?.largestPayment ?? 0, "NGN"),
      detail: stats?.largestPaymentClient
        ? `From ${stats.largestPaymentClient}`
        : "No successful payments yet",
    },
  ];

  return (
    <div className="dashboard-scrollbar min-w-0 flex-1 overflow-auto p-3 font-grotesk sm:p-4">
      <div className="mx-auto max-w-7xl py-3 sm:py-6">
        <PageHeader
          title="Transactions"
          currentPage="Payments"
          desc="Monitor incoming payments and their processing status."
          btnName="Record Payment"
          change={() => {
            setRecordError("");
            setIsRecordOpen(true);
          }}
        />

        {isRecordOpen && (
          <RecordPaymentDialog
            isSaving={recordMutation.isPending}
            error={recordError}
            onClose={() => setIsRecordOpen(false)}
            onSubmit={submitRecord}
          />
        )}
        {selectedPayment && (
          <PaymentDetailsDialog
            payment={selectedPayment}
            onClose={() => setSelectedPayment(null)}
          />
        )}

        <section className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {cards.map((stat) => (
            <article
              key={stat.label}
              className="space-y-1 border border-border/50 px-2.5 py-2.5 sm:px-5 sm:py-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border/70 pb-2 font-unbounded">
                <p className="text-[9px] font-bold uppercase text-muted sm:text-[10px]">
                  {stat.label}
                </p>
                <h2 className="break-words text-[10px] font-bold leading-tight tracking-wide text-white sm:text-xs">
                  {stat.value}
                </h2>
              </div>
              <p className="pt-1 text-[10px] leading-4 text-muted sm:text-xs">
                {stat.detail}
              </p>
            </article>
          ))}
        </section>

        <section className="mt-6 rounded-sm border border-border bg-card p-3">
          <div className="flex flex-col gap-3 md:flex-row">
            <label className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                key={search}
                defaultValue={search}
                onChange={(event) => setSearchFilter(event.target.value)}
                className="w-full rounded-sm border border-border bg-secondary py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted"
                placeholder="Search reference, client, or invoice…"
                aria-label="Search payments"
              />
            </label>
            <div className="grid grid-cols-2 gap-2 md:flex">
              <select
                value={status}
                onChange={(event) =>
                  updateParams((params) =>
                    event.target.value
                      ? params.set("status", event.target.value)
                      : params.delete("status"),
                  )
                }
                className="min-w-0 w-full rounded-sm border border-border bg-secondary px-2 py-2 text-xs text-muted outline-none md:w-auto md:px-3"
                aria-label="Filter payments by status"
              >
                <option value="">All statuses</option>
                <option value="SUCCESS">Successful</option>
                <option value="PENDING">Pending</option>
                <option value="FAILED">Failed</option>
              </select>
              <select
                value={date}
                onChange={(event) =>
                  updateParams((params) =>
                    event.target.value ? params.set("date", event.target.value) : params.delete("date"),
                  )
                }
                className="min-w-0 w-full rounded-sm border border-border bg-secondary px-2 py-2 text-xs text-muted outline-none md:w-auto md:px-3"
                aria-label="Filter payments by date"
              >
                <option value="">All dates</option>
                <option value="THIS_MONTH">This month</option>
                <option value="LAST_MONTH">Last month</option>
              </select>
            </div>
          </div>
        </section>

        {isLoading ? (
          <div className="mt-4 border border-border bg-card py-12 text-center text-sm text-muted">
            <CreditCard size={18} className="mx-auto mb-2 animate-pulse" />{" "}
            Loading payments…
          </div>
        ) : error ? (
          <p
            role="alert"
            className="mt-4 border border-border bg-card py-12 text-center text-sm text-red-300"
          >
            Couldn’t load payments. {error.message}
          </p>
        ) : payments.length > 0 ? (
          <PaymentTable payments={payments} onView={setSelectedPayment} />
        ) : (
          <div className="mt-4 border border-dashed border-border py-12 text-center">
            <CreditCard size={20} className="mx-auto text-muted" />
            <p className="mt-3 text-sm text-white">No payments found</p>
            <p className="mt-1 text-xs text-muted">
              Try changing your search or filters.
            </p>
          </div>
        )}

        {!error && (
          <NavigationButton
            meta={meta}
            page={page}
            showViewAll={false}
            isFetching={isFetching}
            path="payments"
          />
        )}
      </div>
    </div>
  );
}

export default Page;
