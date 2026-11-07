import z from "zod";

export const safeSettingUpdate = z
  .object({
    businessName: z.string().optional(),
    businessEmail: z.string().optional(),
    businessPhone: z.string().optional(),
    businessAddress: z.string().optional(),
    logoUrl: z.string().optional(),
    currency: z.string().optional(),
    invoicePrefix: z.string().optional(),
    invoiceNumber: z.int().optional(),
    defaultTaxRate: z.float32().optional(),
    defaultNotes: z.string().optional(),
    bankName: z.string().optional(),
    accountName: z.string().optional(),
    accountNumber: z.string().optional(),
    BTCAddress: z.string().optional(),
    paymentInstructions: z.string().optional(),
  })
  .strict();
