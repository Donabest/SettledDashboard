import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "./userApi";

export function useUser(token: string | null | undefined) {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["user"],
    queryFn: getCurrentUser,
    enabled: !!token,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  return { getUser: data, isLoading: isPending, error, refetch };
}
