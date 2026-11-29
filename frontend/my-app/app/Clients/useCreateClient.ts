import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ClientFormValues } from "../components/clientModal";
import { createClient } from "../services/clientApi";
import { useActionFeedback } from "../context/actionFeedback";

export function useCreateClient() {
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (values: ClientFormValues) => createClient(values),
    onSuccess: (_response, values) => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      notify({
        title: "Client added",
        description: `${values.name} is now saved in your client list.`,
        actionLabel: "View clients",
        actionHref: "/Clients",
      });
    },
  });

  return { createClient: mutateAsync, isCreating: isPending };
}
