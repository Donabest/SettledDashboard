import { z } from "zod";

export const invoiceSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    amount: z.number().positive("Must be Positive"),
    status: z.enum(["paid", "unpaid"], "Status is either:paid,unpaid"),
    dueDate: z.iso.datetime(),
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

export const signUpUserSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    email: z.email({
      pattern: z.regexes.email,
      message: "Please enter a valid email address",
    }),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
    confirmPassword: z.string(),
    photo: z.string().optional(),
    changePasswordAt: z.date().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const updateMeSchema = z
  .object({
    name: z.string().min(1, "Name is required").optional(),
    email: z
      .email({
        pattern: z.regexes.email,
        message: "Please enter a valid email address",
      })
      .optional(),

    photo: z.string().optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Please provide at least one field to update",
  );
