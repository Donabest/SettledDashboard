import { z } from "zod";

export const safeAPIquery = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const safeInvoiceQuery = safeAPIquery.extend({
  sort: z
    .enum(["createdAt", "amount", "dueDate", "title", "status"])
    .optional(),
  fields: z
    .string()
    .refine(
      (val) =>
        val
          .split(",")
          .every((f) => ["title", "amount", "status", "dueDate"].includes(f)),
      "Invalid field name",
    )
    .optional(),

  status: z.enum(["paid", "unpaid"]).optional(),
  minAmount: z.coerce.number().nonnegative().optional(),
});

export const safeClientQuery = safeAPIquery.extend({
  sort: z.enum(["createdAt", "name", "email"]).optional(),
  fields: z
    .string()
    .refine((val) =>
      val
        .split(",")
        .every(
          (field) => ["name", "email", "phone", "createdAt"].includes(field),
          "Invalid field name",
        ),
    )
    .optional(),
});
