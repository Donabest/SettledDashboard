import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useActionFeedback } from "../context/actionFeedback";
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../services/notificationApi";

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

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();

  return useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (cause) => {
      notify({
        tone: "error",
        title: "Couldn’t update notification",
        description: cause instanceof Error ? cause.message : "Please try again.",
      });
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();

  return useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      notify({
        tone: "success",
        title: "Inbox cleared",
        description: "All notifications are marked as read.",
      });
    },
    onError: (cause) => {
      notify({
        tone: "error",
        title: "Couldn’t update notifications",
        description: cause instanceof Error ? cause.message : "Please try again.",
      });
    },
  });
}
