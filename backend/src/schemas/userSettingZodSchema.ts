import z from "zod";

export const safeSettingUpdate = z
  .object({
    businessName: z.string().optional(),
    businessEmail: z.string().optional(),
    businessPhone: z.string().optional(),
    businessAddress: z.string().optional(),
    logoUrl: z.string().optional(),
    currency: z
      .string()
      .regex(/^[A-Z]{3}$/, "Currency must be a 3-letter ISO code")
      .optional(),
    invoicePrefix: z.string().max(12).optional(),
    defaultTaxRate: z.float32().min(0).max(100).optional(),
    defaultNotes: z.string().max(2000).optional(),
    defaultTerms: z.array(z.string().trim().min(1).max(500)).max(30).optional(),
    defaultPaymentTermDays: z.int().min(0).max(365).optional(),
    notificationsEnabled: z.boolean().optional(),
    invoiceNotifications: z.boolean().optional(),
    paymentNotifications: z.boolean().optional(),
    clientNotifications: z.boolean().optional(),
    reminderNotifications: z.boolean().optional(),
    bankName: z.string().optional(),
    accountName: z.string().optional(),
    accountNumber: z.string().optional(),
    BTCAddress: z.string().optional(),
    paymentInstructions: z.string().optional(),
  })
  .strict();
