import { z } from "zod";

export const safeAPIquery = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  sort: z
    .enum(["createdAt", "amount", "dueDate", "title", "status"])
    .optional(),

  fields: z.string().optional(),
});

export const safeInvoiceQuery = z.object({
  status: z.enum(["paid", "unpaid"]).optional(),
  minAmount: z.coerce.number().nonnegative().optional(),
});
