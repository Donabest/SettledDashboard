import { z } from "zod";

export const loginSchema = z.object({
  email: z.email({
    pattern: z.regexes.email,
    message: "Please enter a valid email address",
  }),
  password: z.string().min(1, "Enter your password."),
});

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name."),
    email: z.email({
      pattern: z.regexes.email,
      message: "Please enter a valid email address",
    }),
    password: z.string().min(8, "Use at least 8 characters."),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords does not match",
  });
