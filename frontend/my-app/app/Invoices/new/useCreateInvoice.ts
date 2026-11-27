import { createInvoice } from "@/app/services/invoiceApi";
import { createInvoiceValues } from "@/app/types/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending, error } = useMutation({
    mutationFn: (input: createInvoiceValues) => createInvoice(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice"] });
    },
  });

  return { createInvoice: mutateAsync, isLoading: isPending, error };
}
