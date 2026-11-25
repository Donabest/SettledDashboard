"use client";

import { Search } from "lucide-react";
import InvoiceTable from "../components/invoiceTable";
import PageHeader from "../components/pageHeader";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";

function Page() {
  const searchParams = useSearchParams();
  const pathName = usePathname();
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function updateParams(update: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    update(params);
    params.set("page", "1");
    router.replace(`${pathName}?${params}`, { scroll: false });
  }

  function setFilter(status: string) {
    updateParams((p) =>
      status ? p.set("status", status) : p.delete("status"),
    );
  }

  function setSortBy(sort: string) {
    updateParams((p) => (sort ? p.set("sort", sort) : p.delete("sort")));
  }

  function setSearchFilter(value: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const term = value.trim().slice(0, 50);
      updateParams((p) =>
        term.length >= 2 ? p.set("search", term) : p.delete("search"),
      );
    }, 400);
  }
  return (
    <div className="dashboard-scrollbar flex-1 overflow-auto p-4 font-grotesk">
      <div className="mx-auto max-w-7xl py-6">
        <PageHeader
          title="Billing"
          currentPage="Invoices"
          desc="Create, track, and manage every client invoice."
          btnName="New Invoice"
          btnHref="/Invoices/new"
        />

        <section className="mt-6 rounded-sm border border-border bg-card p-3">
          <div className="flex flex-col gap-3 md:flex-row">
            <label className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                className="w-full rounded-sm border border-border bg-secondary py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted "
                placeholder="Search invoice or client..."
                onChange={(e) => setSearchFilter(e.target.value)}
              />
            </label>
            <div className="flex gap-2">
              <select
                name="All Statuses"
                id="status"
                className="flex items-center gap-2 rounded-sm border border-border px-3 py-2 text-xs text-muted transition-colors outline-0  hover:bg-white/5 hover:text-white"
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="" className="bg-main border-border">
                  All Statuses
                </option>
                <option value="PAID" className="bg-main border-border">
                  PAID
                </option>
                <option value="UNPAID" className="bg-main border-border">
                  UNPAID
                </option>
                <option value="PARTIALLY_PAID" className="bg-main">
                  PARTIALLY PAID
                </option>
              </select>

              <select
                name="sortBy"
                id="sort"
                className="flex items-center gap-2 rounded-sm border border-border px-3 py-2 text-xs text-muted transition-colors outline-0 bg-main hover:bg-white/5 hover:text-white"
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="" className="bg-main border-border">
                  Sort By
                </option>
                <option value="createdAt" className="bg-main border-border">
                  created Time
                </option>
                <option value="total" className="bg-main border-border">
                  Total Amount
                </option>
                <option value="dueDate" className="bg-main border-border">
                  Due Date
                </option>
                <option value="status" className="bg-main border-border">
                  status
                </option>
              </select>
            </div>
          </div>
        </section>

        <InvoiceTable
          title="All invoices"
          description="Your latest invoices and their payment status"
          showViewAll={false}
          className="mt-4"
        />
      </div>
    </div>
  );
}

export default Page;
