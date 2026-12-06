import { z } from "zod";

const invoiceListItem = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.number().int().positive("Quanlity must be positive"),
  unitPrice: z.number().int().positive("Unit price must be positive"),
});

const schedulePayment = z
  .object({
    percentage: z.int().min(1).max(100),
    description: z.string().trim().min(1, "Add a payment milestone"),
    dueDate: z
      .union([z.iso.datetime(), z.iso.date()])
      .transform((value) =>
        value.length === 10 ? `${value}T00:00:00.000Z` : value,
      ),
  })
  .strict();

export const createInvoiceSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    status: z
      .enum(
        ["PAID", "UNPAID", "PARTIALLY_PAID"],
        "Status is either:PAID,UNPAID,PARTIALLY PAID",
      )
      .optional(),
    dueDate: z
      .union([z.iso.datetime(), z.iso.date()])
      .transform((value) =>
        value.length === 10 ? `${value}T00:00:00.000Z` : value,
      ),
    clientId: z.cuid2(),
    items: z.array(invoiceListItem).min(1, "Atleast 1 item is required"),
    taxRate: z.number().nonnegative().optional(),
    discount: z.number().min(0).max(100),
    notes: z.string().optional(),
    splitPayment: z.boolean(),
    terms: z.array(z.object({ text: z.string() })).optional(),
    paymentSchedule: z.array(schedulePayment).optional(),
  })
  .strict()
  .superRefine((invoice, context) => {
    if (!invoice.splitPayment) return;

    const schedule = invoice.paymentSchedule ?? [];
    if (schedule.length < 2) {
      context.addIssue({
        code: "custom",
        message: "Add at least two payment milestones.",
        path: ["paymentSchedule"],
      });
    }

    const total = schedule.reduce(
      (sum, payment) => sum + payment.percentage,
      0,
    );
    if (total !== 100) {
      context.addIssue({
        code: "custom",
        message: `Payment percentages must add up to 100% (currently ${total}%).`,
        path: ["paymentSchedule"],
      });
    }
  });

export type InvoiceInput = z.input<typeof createInvoiceSchema>;
export type InvoiceOutput = z.output<typeof createInvoiceSchema>;
export const invoiceSchemaUpdate = z
  .object({
    title: z.string().min(1, "Title is required").optional(),
    items: z
      .array(invoiceListItem)
      .min(1, "At least 1 item is required")
      .optional(),
    taxRate: z.number().nonnegative().optional(),
    discount: z.number().min(0).max(100).optional(),
    clientId: z.cuid2().optional(),
    dueDate: z.iso.datetime().optional(),
    notes: z.string().optional(),
    terms: z.array(z.string()).optional(),
    splitPayment: z.boolean().optional(),
    invRef: z.string().optional(),
    paymentSchedule: z
      .array(schedulePayment)
      .min(2, "Atleast 2 split is required")
      .optional(),
  })
  .strict();
