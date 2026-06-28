import { z } from "zod";

// Mirrors the backend CreateUserSchema / ResetPasswordSchema
// (REPOS/backend/src/modules/users/users.schemas.ts).

export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(100),
  email: z.string().trim().email("Email tidak valid"),
  password: z.string().min(8, "Minimal 8 karakter").max(72),
  phone: z
    .string()
    .trim()
    .min(5, "Minimal 5 karakter")
    .max(20)
    .optional()
    .or(z.literal("")),
  roleId: z.number().int().positive("Pilih role"),
});

export type CreateUserValues = z.infer<typeof createUserSchema>;

export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Minimal 8 karakter").max(72),
});

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
