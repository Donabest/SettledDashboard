import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getNotifications } from "../services/notificationApi";

export function useNotifications(page: number, unreadOnly: boolean) {
  const list = useQuery({
    queryKey: ["notifications", unreadOnly ? "unread" : "all", page],
    queryFn: () => getNotifications(page, unreadOnly),
    placeholderData: keepPreviousData,
  });
  const unreadCount = useUnreadNotificationCount();

  return {
    notifications: list.data?.data ?? [],
    meta: list.data?.meta,
    unreadCount,
    isLoading: list.isPending,
    isFetching: list.isFetching,
    error: list.error,
  };
}

export function useUnreadNotificationCount() {
  const result = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: () => getNotifications(1, true, 1),
    select: (result) => result.meta.total,
    refetchInterval: 30_000,
  });
  return result.data ?? 0;
}
