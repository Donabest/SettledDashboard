import { createInvoice } from "@/app/services/invoiceApi";
import { createInvoiceValues } from "@/app/types/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useActionFeedback } from "@/app/context/actionFeedback";

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const { mutateAsync, isPending, error } = useMutation({
    mutationFn: (input: createInvoiceValues) => createInvoice(input),
    onSuccess: (response, invoice) => {
      queryClient.invalidateQueries({ queryKey: ["invoice"] });
      notify({
        title: "Invoice created",
        description: `“${invoice.title}” is ready to review.`,
        actionLabel: "Review invoice",
        actionHref: `/Invoices/${encodeURIComponent(response.invoices.id)}`,
      });
    },
  });

  return { createInvoice: mutateAsync, isLoading: isPending, error };
}
