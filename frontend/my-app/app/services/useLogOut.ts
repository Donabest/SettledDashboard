import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { clearAuthSession } from "./authSessions";
import { logOut } from "./authApi";

export function useLogOut() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutateAsync: logOutUser, isPending } = useMutation({
    mutationKey: ["logout"],
    mutationFn: async () => {
      const serverLogout = logOut().catch(() => undefined);

      clearAuthSession();
      queryClient.clear();
      router.replace("/login");

      await serverLogout;
    },
  });

  return { logOutUser, isPending };
}
