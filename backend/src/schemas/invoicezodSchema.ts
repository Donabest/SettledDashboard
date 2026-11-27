import { z } from "zod";

const invoiceListItem = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.number().int().positive("Quanlity must be positive"),
  unitPrice: z.number().int().positive("Unit price must be positive"),
});

const schedulePayment = z
  .object({
    percentage: z.int().min(1).max(100),
    description: z.string(),
    dueDate: z.iso.datetime(),
  })
  .strict();

export const invoiceSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    status: z
      .enum(
        ["PAID", "UNPAID", "PARTIALLY_PAID"],
        "Status is either:PAID,UNPAID,PARTIALLY PAID",
      )
      .optional(),
    dueDate: z.iso.datetime(),
    number: z.string().optional(),
    clientId: z.cuid2(),
    items: z.array(invoiceListItem).min(1, "Atleast 1 item is required"),
    taxRate: z.number().nonnegative().optional(),
    discount: z.number().nonnegative().default(0),
    notes: z.string().optional(),
    splitPayment: z.boolean().default(false),
    terms: z.string().array().optional(),
    invRef: z.string().optional(),
    paymentSchedule: z
      .array(schedulePayment)
      .min(2, "Atleast 2 split is required")
      .optional(),
  })
  .strict();

const scheduleSchemaUpdate = z
  .object({
    percentage: z.int().min(1).max(100).optional(),
    description: z.string().optional(),
    dueDate: z.iso.datetime().optional(),
  })
  .strict();

export const invoiceSchemaUpdate = z
  .object({
    title: z.string().min(1, "Title is required").optional(),
    items: z
      .array(invoiceListItem)
      .min(1, "At least 1 item is required")
      .optional(),
    taxRate: z.number().nonnegative().optional(),
    discount: z.number().nonnegative().optional(),
    clientId: z.cuid2().optional(),
    dueDate: z.iso.datetime().optional(),
    notes: z.string().optional(),
    terms: z.array(z.string()).optional(),
    invRef: z.string().optional(),
    splitPayment: z.boolean().optional(),
    paymentSchedule: z
      .array(schedulePayment)
      .min(2, "Atleast 2 split is required")
      .optional(),
  })
  .strict();
