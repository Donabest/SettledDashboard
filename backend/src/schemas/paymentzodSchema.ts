import z from "zod";

export const paymentQuerySchema = z
  .object({
    scheduleId: z.string().optional(),
  })
  .strict();

export const paymentRecordSchema = z
  .object({
    paymentMethod: z.enum(
      ["BANK_TRANSFER", "BITCOIN", "CASH", "OTHER"],
      "Invalid payment method",
    ),
    reference: z.string().trim().optional(),
  })
  .strict();
