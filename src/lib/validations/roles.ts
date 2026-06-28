import { z } from "zod";

// Mirrors the backend CreateRoleSchema / UpdateRoleSchema name+description rules
// (REPOS/backend/src/modules/roles/roles.schemas.ts). The permission checklist is
// managed as controlled state (a string[]) outside RHF, so it isn't part of this
// schema — empty selections are valid.
export const roleFormSchema = z.object({
  name: z.string().trim().min(2, "Minimal 2 karakter").max(50),
  description: z.string().trim().max(255, "Maksimal 255 karakter").optional().or(z.literal("")),
});

export type RoleFormValues = z.infer<typeof roleFormSchema>;
