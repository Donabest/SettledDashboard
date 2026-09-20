import z from "zod";

export const paymentQuerySchema = z
  .object({
    scheduleId: z.string().optional(),
  })
  .strict();
