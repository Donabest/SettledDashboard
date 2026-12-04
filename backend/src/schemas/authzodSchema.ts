import { z } from "zod";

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
    phone: z
      .string()
      .trim()
      .max(30, "Phone number is too long")
      .nullable()
      .optional(),

    photo: z.string().optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Please provide at least one field to update",
  );

export const resetPasswordSchema = z
  .object({
    confirmPassword: z.string(),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    "Password does not match",
  );

export const updateMypasswordSchema = z
  .object({
    currentPassword: z.string(),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
    confirmPassword: z.string(),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    "Password does not match",
  )
  .strict();
