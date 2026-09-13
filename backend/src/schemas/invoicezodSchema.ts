import { z } from "zod";

export const invoiceSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    amount: z.number().positive("Must be Positive"),
    status: z.enum(["paid", "unpaid"], "Status is either:paid,unpaid"),
    dueDate: z.iso.datetime(),
    clientId: z.string().optional(),
  })
  .strict();

export const invoiceSchemaUpdate = z
  .object({
    title: z.string().min(1, "Title is required").optional(),
    amount: z.number().positive("Must be Positive").optional(),
    status: z
      .enum(["paid", "unpaid"], "Status is either:paid,unpaid")
      .optional(),
    dueDate: z.iso.datetime().optional(),
  })
  .strict();
