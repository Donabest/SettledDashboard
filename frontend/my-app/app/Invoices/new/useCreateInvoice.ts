import { createInvoice } from "@/app/services/invoiceApi";
import { createInvoiceValues } from "@/app/types/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useActionFeedback } from "@/app/context/actionFeedback";

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const { mutateAsync, isPending, error } = useMutation({
    mutationFn: (input: createInvoiceValues) => createInvoice(input),
    onSuccess: (_response, invoice) => {
      queryClient.invalidateQueries({ queryKey: ["invoice"] });
      notify({
        title: "Invoice created",
        description: `“${invoice.title}” is saved and ready to review.`,
        actionLabel: "View invoices",
        actionHref: "/Invoices",
      });
    },
  });

  return { createInvoice: mutateAsync, isLoading: isPending, error };
}
