import { z } from "zod";

export const safeAPIquery = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const safeInvoiceQuery = safeAPIquery.extend({
  sort: z
    .enum(["createdAt", "total", "dueDate", "title", "status", "number"])
    .optional(),
  fields: z
    .string()
    .refine(
      (val) =>
        val
          .split(",")
          .every((f) => ["title", "total", "status", "dueDate"].includes(f)),
      "Invalid field name",
    )
    .optional(),

  status: z.enum(["PAID", "UNPAID", "PARTIALLY_PAID"]).optional(),
  minAmount: z.coerce.number().nonnegative().optional(),
  search: z.string().trim().max(50).optional(),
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
          "Invalid field name ",
        ),
    )
    .optional(),
  search: z.string().trim().max(50).optional(),
});

export const safePaymentQuery = safeAPIquery.extend({
  sort: z.enum(["createdAt", "amount", "status"]).optional(),
  status: z.enum(["PENDING", "SUCCESS", "FAILED"]).optional(),
  date: z.enum(["THIS_MONTH", "LAST_MONTH"]).optional(),
  search: z.string().trim().max(50).optional(),
});

export const safeInvoicePaymentOptionsQuery = safeAPIquery.extend({
  search: z.string().trim().max(50).optional(),
});

export const safeActivityQuery = safeAPIquery.extend({
  sort: z.enum(["NEWEST", "OLDEST"]).optional(),
  type: z
    .enum(["PAYMENT", "INVOICE", "REMINDER", "CLIENT", "ACCOUNT"])
    .optional(),
  date: z.enum(["TODAY", "YESTERDAY", "EARLIER"]).optional(),
  search: z.string().trim().max(50).optional(),
});

export const safeNotificationQuery = safeAPIquery.extend({
  search: z.string().trim().max(50).optional(),
});
