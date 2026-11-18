import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AuthRequest } from "../services/authApi";
import { useRouter } from "next/navigation";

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

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["signup"] });
      router.push("/");
    },
  });

  return { signup: mutateAsync, isLoading: isPending };
}
