import { createInvoice } from "@/app/services/invoiceApi";
import { useMutation } from "@tanstack/react-query";

export function useCreateInvoice() {
  const { mutate } = useMutation({
    mutationFn: createInvoice,
  });
}
