import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getPayments } from "../services/paymentApi";
import type { PaymentQuery } from "../services/paymentApi";

export function usePayments(query: PaymentQuery) {
  const result = useQuery({
    queryKey: ["payments", query],
    queryFn: () => getPayments(query),
    placeholderData: keepPreviousData,
  });
  return {
    payments: result.data?.data ?? [],
    meta: result.data?.meta,
    stats: result.data?.stats,
    isLoading: result.isPending,
    isFetching: result.isFetching,
    error: result.error,
  };
}
