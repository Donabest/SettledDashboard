import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getAllInvoice,
  getInvoiceById,
  InvoiceQuery,
} from "../services/invoiceApi";

export function useGetAllInvoice(query: InvoiceQuery) {
  const { data, isPending, error, isFetching } = useQuery({
    queryKey: ["invoices", query],
    queryFn: () => getAllInvoice(query),
    placeholderData: keepPreviousData,
  });

  return { getAllInvoices: data, isLoading: isPending, error, isFetching };
}

export function useGetInvoiceById(id: string) {
  const { data, isPending, error } = useQuery({
    queryKey: ["invoice", id],
    queryFn: () => getInvoiceById(id),
    enabled: Boolean(id),
  });

  return { invoice: data?.data, isLoading: isPending, error };
}
