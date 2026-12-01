import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getNotifications } from "../services/notificationApi";

export function useNotifications(page: number, unreadOnly: boolean) {
  const list = useQuery({
    queryKey: ["notifications", unreadOnly ? "unread" : "all", page],
    queryFn: () => getNotifications(page, unreadOnly),
    placeholderData: keepPreviousData,
  });
  const unreadCount = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: () => getNotifications(1, true, 1),
    select: (result) => result.meta.total,
  });

  return {
    notifications: list.data?.data ?? [],
    meta: list.data?.meta,
    unreadCount: unreadCount.data ?? 0,
    isLoading: list.isPending,
    isFetching: list.isFetching,
    error: list.error,
  };
}
