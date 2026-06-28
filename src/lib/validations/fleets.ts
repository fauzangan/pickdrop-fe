import { z } from "zod";
import { ROUTE_VEHICLE_TYPES } from "@/lib/routes/vehicle-types";

// Mirrors the backend CreateFleetSchema / UpdateFleetSchema
// (REPOS/backend/src/modules/fleets/fleets.schemas.ts). No numeric fields → no
// zod-v4 valueAsNumber gotcha; isActive is a plain checkbox boolean.
export const fleetFormSchema = z.object({
  name: z.string().trim().min(2, "Minimal 2 karakter").max(120),
  type: z.enum(ROUTE_VEHICLE_TYPES),
  description: z.string().trim().max(1000, "Maksimal 1000 karakter").optional(),
  isActive: z.boolean(),
});

export type FleetFormValues = z.infer<typeof fleetFormSchema>;
