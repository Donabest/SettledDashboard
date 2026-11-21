import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AuthRequest } from "../services/authApi";
import { useRouter } from "next/navigation";

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      AuthRequest("login", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["login"] });
      router.replace("/");
    },
  });

  return { login: mutateAsync, isLoading: isPending };
}
