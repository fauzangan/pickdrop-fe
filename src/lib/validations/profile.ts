import { z } from "zod";

// Mirrors the backend UpdateProfileSchema (REPOS/backend/src/modules/auth/auth.schemas.ts).
// Email is the login identity and is not editable here.
export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  phone: z
    .string()
    .trim()
    .min(5, "At least 5 characters")
    .max(20, "At most 20 characters")
    .optional()
    .or(z.literal("")),
});

export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;

// Mirrors the backend ChangePasswordSchema. confirmPassword is client-only
// (not sent) — a UX guard against typos.
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "At least 8 characters").max(72),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
