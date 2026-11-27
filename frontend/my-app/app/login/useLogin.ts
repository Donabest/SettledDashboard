import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AuthRequest } from "../services/authApi";
import { useRouter } from "next/navigation";
import { ApiError } from "../lib/ApiError";

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      AuthRequest("login", data),
    retry: (count, err) =>
      err instanceof ApiError && err.status === 503 && count < 2,
    retryDelay: 3000,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["login"] });
      router.replace("/");
    },
  });

  return { login: mutateAsync, isLoading: isPending };
}
