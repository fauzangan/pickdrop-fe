import { z } from "zod";

// Mirrors the backend LoginSchema (REPOS/backend/src/modules/auth/auth.schemas.ts).
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

// Mirrors the backend RegisterSchema (REPOS/backend/src/modules/auth/auth.schemas.ts).
// confirmPassword is client-only (not sent) — a UX guard against typos.
export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(100),
    email: z.string().trim().min(1, "Email is required").email("Invalid email format"),
    password: z.string().min(8, "At least 8 characters").max(72),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    phone: z
      .string()
      .trim()
      .min(5, "At least 5 characters")
      .max(20, "At most 20 characters")
      .optional()
      .or(z.literal("")),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
