import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { clientParam, getAllClient } from "../services/clientApi";

export function useGetAllClient(query: clientParam) {
  const { data, isPending, isFetching, error } = useQuery({
    queryFn: () => getAllClient(query),
    queryKey: ["clients", query],
    placeholderData: keepPreviousData,
  });

  return { getAllClients: data, isLoading: isPending, isFetching, error };
}
