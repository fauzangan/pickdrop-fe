import { z } from "zod";

// Mirrors the backend UpdateTemplateSchema constraints (subject trim 1–255,
// bodyHtml 1–20000, isActive boolean). No numeric fields here, so the zod-v4
// valueAsNumber gotcha (M12/M13) doesn't apply; isActive is a plain checkbox boolean.
export const updateTemplateSchema = z.object({
  subject: z.string().trim().min(1, "Subjek wajib diisi").max(255, "Maksimal 255 karakter"),
  bodyHtml: z.string().min(1, "Isi template wajib diisi").max(20000, "Maksimal 20.000 karakter"),
  isActive: z.boolean(),
});

export type UpdateTemplateValues = z.infer<typeof updateTemplateSchema>;
