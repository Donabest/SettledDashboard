import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ClientFormValues } from "../components/clientModal";
import { createClient } from "../services/clientApi";

export function useCreateClient() {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (values: ClientFormValues) => createClient(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clients"] }),
  });

  return { createClient: mutateAsync, isCreating: isPending };
}
