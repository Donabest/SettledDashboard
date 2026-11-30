import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ClientFormValues } from "../components/clientModal";
import { deleteClient, updateClient } from "../services/clientApi";
import { useActionFeedback } from "../context/actionFeedback";

export function useClientActions() {
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: ClientFormValues }) =>
      updateClient(id, values),
    onSuccess: (_result, { values }) => {
      void queryClient.invalidateQueries({ queryKey: ["clients"] });
      void queryClient.invalidateQueries({ queryKey: ["client"] });
      notify({
        tone: "success",
        title: "Client updated",
        description: `${values.name}’s details were saved.`,
        actionLabel: "View clients",
        actionHref: "/Clients",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteClient,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["clients"] });
      void queryClient.invalidateQueries({ queryKey: ["client"] });
      notify({
        tone: "success",
        title: "Client deleted",
        description: "The client was removed from your list.",
        actionLabel: "View clients",
        actionHref: "/Clients",
      });
    },
  });

  return {
    updateClient: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteClient: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
