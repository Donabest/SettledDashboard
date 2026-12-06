"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, FileText, Loader } from "lucide-react";
import { useGetInvoiceById } from "../useInvoice";
import InvoiceEditDialog from "../../components/invoiceEditDialog";
import InvoiceDetailSheet from "../../components/invoiceDetailSheet";
import InvoiceDetailToolbar from "../../components/invoiceDetailToolbar";
import InvoiceDeleteDialog from "../../components/invoiceDeleteDialog";

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editFromTable = searchParams.get("edit") === "1";
  const { invoice, isLoading, error } = useGetInvoiceById(id);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const canManageInvoice =
    invoice?.status !== "PAID" && invoice?.status !== "PARTIALLY_PAID";

  function closeEditDialog() {
    setIsEditOpen(false);
    router.replace(`/Invoices/${encodeURIComponent(id)}`, { scroll: false });
  }

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center text-muted">
        <Loader size={20} className="animate-spin" />
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="dashboard-scrollbar min-w-0 flex-1 overflow-auto p-3 font-grotesk sm:p-4">
        <div className="mx-auto max-w-7xl py-3 sm:py-6">
          <Link
            href="/Invoices"
            className="inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-white"
          >
            <ArrowLeft size={15} /> Back to invoices
          </Link>
          <div className="mt-5 border border-border bg-card px-5 py-16 text-center">
            <FileText size={24} className="mx-auto text-muted" />
            <p className="mt-3 text-sm font-medium text-white">
              Couldn&apos;t load this invoice
            </p>
            <p className="mt-1 text-xs text-muted">
              {error?.message ?? "The invoice may have been removed."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-scrollbar min-w-0 flex-1 overflow-auto p-3 font-grotesk sm:p-4">
      <div className="mx-auto max-w-7xl py-3 sm:py-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/Invoices"
            className="inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-white"
          >
            <ArrowLeft size={15} /> Invoices
          </Link>
          <InvoiceDetailToolbar
            invoice={invoice}
            canManage={canManageInvoice}
            onEdit={() => setIsEditOpen(true)}
            onDelete={() => setIsDeleteOpen(true)}
          />
        </div>

        <InvoiceDetailSheet invoice={invoice} />
      </div>

      {(editFromTable || isEditOpen) && canManageInvoice && (
        <InvoiceEditDialog
          key={invoice.id}
          invoice={invoice}
          onClose={closeEditDialog}
        />
      )}

      {isDeleteOpen && (
        <InvoiceDeleteDialog
          invoice={invoice}
          onClose={() => setIsDeleteOpen(false)}
        />
      )}
    </div>
  );
}
