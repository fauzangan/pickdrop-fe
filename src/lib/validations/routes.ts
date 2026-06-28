import { z } from "zod";

// Mirrors the backend CreateRouteSchema / UpdateRouteSchema
// (REPOS/backend/src/modules/routes/routes.schemas.ts).
// ⚠️ price is a number input → register("price", { valueAsNumber: true }) + z.number()
// (NOT z.coerce — avoids the zod-v4 input/output type clash with RHF; see M12/M13).
export const routeFormSchema = z.object({
  origin: z.string().trim().min(2, "Minimal 2 karakter").max(120),
  destination: z.string().trim().min(2, "Minimal 2 karakter").max(120),
  // Vehicle picked from the Vehicle (fleet) catalogue. Kept as a string for the
  // <select>; converted to a number on submit.
  fleetId: z.string().min(1, "Pilih kendaraan"),
  price: z.number({ error: "Harga wajib diisi" }).positive("Harga harus lebih dari 0"),
  // Driver/crew that operates this route. Kept as a string for the <select>
  // ("" = none); converted to number|null on submit.
  driverId: z.string(),
  isActive: z.boolean(),
});

export type RouteFormValues = z.infer<typeof routeFormSchema>;
