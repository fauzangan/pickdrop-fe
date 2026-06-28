import { z } from "zod";

// Edit form — mirrors the editable subset of the backend UpdateBookingSchema
// (REPOS/backend/src/modules/bookings/bookings.schemas.ts). Only changed (dirty)
// fields are submitted, so an untouched past pickupDate is not re-validated by the
// backend's future-date rule. Passenger counts use number inputs with valueAsNumber
// + z.number() (NOT z.coerce — the zod-v4 RHF gotcha).
export const editBookingSchema = z.object({
  pickupDate: z.string().min(1, "Tanggal keberangkatan wajib diisi"),
  tripType: z.enum(["ONE_WAY", "RETURN"]),
  returnDate: z.string().optional(),
  adultCount: z.number().int().min(1, "Minimal 1 penumpang dewasa").max(50),
  childCount: z.number().int().min(0).max(50),
  infantCount: z.number().int().min(0).max(50),
  notes: z.string().max(1000).optional(),
});

export type EditBookingValues = z.infer<typeof editBookingSchema>;
