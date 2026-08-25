import { ChevronDown, Filter, Search } from "lucide-react";
import Button from "../components/button";
import InvoiceTable from "../components/invoiceTable";
import { recentInvoices } from "../data/dashboard";

function page() {
  return (
    <div className="dashboard-scrollbar flex-1 overflow-auto p-4 font-grotesk">
      <div className="mx-auto max-w-7xl py-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-unbounded text-[10px] font-bold uppercase tracking-wider text-primary">
              Billing
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Invoices</h1>
            <p className="mt-2 text-sm text-muted">
              Create, track, and manage every client invoice.
            </p>
          </div>
          <Button>New Invoice</Button>
        </div>

        <section className="mt-6 rounded-sm border border-border bg-card p-3">
          <div className="flex flex-col gap-3 md:flex-row">
            <label className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                className="w-full rounded-sm border border-border bg-secondary py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted focus:border-primary/70"
                placeholder="Search invoice or client..."
              />
            </label>
            <div className="flex gap-2">
              <button className="flex items-center gap-2 rounded-sm border border-border px-3 py-2 text-xs text-muted transition-colors hover:bg-white/5 hover:text-white">
                <Filter size={15} />
                All statuses
                <ChevronDown size={14} />
              </button>
              <button className="flex items-center gap-2 rounded-sm border border-border px-3 py-2 text-xs text-muted transition-colors hover:bg-white/5 hover:text-white">
                Newest first
                <ChevronDown size={14} />
              </button>
            </div>
          </div>
        </section>

        <InvoiceTable
          invoices={recentInvoices}
          title="All invoices"
          description="Your latest invoices and their payment status"
          showViewAll={false}
          className="mt-4"
        />
      </div>
    </div>
  );
}

export default page;
