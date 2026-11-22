import InvoiceTable from "./invoiceTable";

function RecentInvoices() {
  return (
    <InvoiceTable
      title="Recent invoices"
      description="Track your latest billing activity"
      showViewAll
      className="mt-6"
    />
  );
}

export default RecentInvoices;
