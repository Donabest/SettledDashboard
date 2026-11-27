import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AuthRequest } from "../services/authApi";
import { useRouter } from "next/navigation";
import { ApiError } from "../lib/ApiError";

export function useSignup() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (data: {
      name: string;
      email: string;
      password: string;
      confirmPassword: string;
    }) => AuthRequest("signup", data),
    retry: (count, err) =>
      err instanceof ApiError && err.status === 503 && count < 2,
    retryDelay: 3000,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["signup"] });
      router.push("/");
    },
  });

  return { signup: mutateAsync, isLoading: isPending };
}
