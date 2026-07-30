import { z } from "zod";

export const invoiceSchema = z.object({
  title: z.string().min(1, "Title is required"),
  amount: z.number().positive("Must be Positive"),
  status: z.enum(["paid", "unpaid"], "Status is either:paid,unpaid"),
  dueDate: z.iso.datetime(),
});

// export type invoiceSchema = z.infer<typeof invoice>;
