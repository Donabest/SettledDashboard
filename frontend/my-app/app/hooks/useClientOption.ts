import { useQuery } from "@tanstack/react-query";
import { getAllClient } from "../services/clientApi";

export function useClientOptions() {
  const { data, isPending, error } = useQuery({
    queryKey: ["clients", "options"],
    queryFn: () => getAllClient({ page: 1, limit: 100 }),
    staleTime: 5 * 60 * 1000,
  });

  return { clients: data?.clients ?? [], isLoading: isPending, error };
}
