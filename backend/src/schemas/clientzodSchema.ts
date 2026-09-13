import z from "zod";

export const safeClientQuery = z.object({
  name: z.string(),
  email: z.email({
    pattern: z.regexes.email,
    message: "Please enter a valid email address",
  }),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
});

export const safeClientUpdate = z.object({
  name: z.string().optional(),
  email: z
    .email({
      pattern: z.regexes.email,
      message: "Please enter a valid email address",
    })
    .optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
});
