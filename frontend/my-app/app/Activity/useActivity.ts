import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getActivities } from "../services/activityApi";
import type { ActivityQuery } from "../services/activityApi";

export function useActivity(query: ActivityQuery) {
  const result = useQuery({
    queryKey: ["activity", query],
    queryFn: () => getActivities(query),
    placeholderData: keepPreviousData,
  });
  return {
    activities: result.data?.activities ?? [],
    meta: result.data?.meta,
    stats: result.data?.stats,
    isLoading: result.isPending,
    isFetching: result.isFetching,
    error: result.error,
  };
}
