import { z } from "zod";

// Mirrors the backend CreateDriverProfileSchema / CreateVehicleSchema
// (REPOS/backend/src/modules/drivers/drivers.schemas.ts).

// userId uses z.number() + register(..., { valueAsNumber: true }) — the zod-v4
// gotcha from M12 (z.coerce clashes with RHF input/output types).
export const createDriverProfileSchema = z.object({
  userId: z.number().int().positive("Pilih user"),
  licenseNumber: z.string().trim().min(1).max(50).optional().or(z.literal("")),
});

export type CreateDriverProfileValues = z.infer<typeof createDriverProfileSchema>;

export const vehicleSchema = z.object({
  plateNumber: z.string().trim().min(1, "Nomor plat wajib diisi").max(20),
  type: z.enum(["MOTORCYCLE", "CAR", "VAN", "TRUCK"]),
  brand: z.string().trim().max(50).optional().or(z.literal("")),
  model: z.string().trim().max(50).optional().or(z.literal("")),
  color: z.string().trim().max(30).optional().or(z.literal("")),
});

export type VehicleValues = z.infer<typeof vehicleSchema>;
