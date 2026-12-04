import z from "zod";

export const paystackBankAccountSchema = z.object({
  bankCode: z.string().trim().min(1).max(20),
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter a valid 10-digit account number"),
});

export const connectPaystackAccountSchema = paystackBankAccountSchema.extend({
  expectedAccountName: z.string().trim().min(1).max(120),
});
