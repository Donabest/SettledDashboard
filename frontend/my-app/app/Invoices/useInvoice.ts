import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAllInvoice, InvoiceQuery } from "../services/invoiceApi";

export function useGetAllInvoice(query: InvoiceQuery) {
  const { data, isPending, error, isFetching } = useQuery({
    queryKey: ["invoices", query],
    queryFn: () => getAllInvoice(query),
    placeholderData: keepPreviousData,
  });

  return { getAllInvoices: data, isLoading: isPending, error, isFetching };
}
