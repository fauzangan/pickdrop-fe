import { z } from "zod";

export const TRIP_TYPES = ["ONE_WAY", "RETURN"] as const;

// One named traveller (Title + Full Name). Shared by the wizard and guest checkout.
export const passengerSchema = z.object({
  title: z.string().min(1, "Select a title"),
  fullName: z.string().min(1, "Full name is required").max(100),
});

// Mirrors the backend CreateBookingSchema
// (REPOS/backend/src/modules/bookings/bookings.schemas.ts). Route-based ticketing:
// pick a route + departure date + one-way/return + passenger counts. The route
// defines origin/destination/transport/price (no free-form addresses).
// pickupDate/returnDate are <input type="datetime-local"> values (local time); the
// wizard converts them to ISO strings on submit. routeId/paymentChannelId are kept
// as strings for the <select>/radio and converted on submit (RHF doesn't
// valueAsNumber those cleanly). Passenger counts are real numbers (stepper inputs).
export const createBookingSchema = z
  .object({
    routeId: z.string().min(1, "Select a route"),
    pickupDate: z
      .string()
      .min(1, "Departure date is required")
      .refine((v) => new Date(v).getTime() > Date.now(), "Date must be in the future"),
    tripType: z.enum(TRIP_TYPES),
    returnDate: z.string().optional(),
    adultCount: z.number().int().min(1, "At least 1 adult passenger").max(50),
    childCount: z.number().int().min(0).max(50),
    infantCount: z.number().int().min(0).max(50),
    paymentChannelId: z.string().min(1, "Select a payment method"),
    notes: z.string().max(1000).optional(),
    passengers: z.array(passengerSchema).min(1, "Add at least one passenger"),
  })
  .superRefine((data, ctx) => {
    if (data.tripType === "RETURN") {
      if (!data.returnDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Return date is required for a round-trip",
          path: ["returnDate"],
        });
      } else if (new Date(data.returnDate).getTime() <= Date.now()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Return date must be in the future",
          path: ["returnDate"],
        });
      }
    }
    const expected = data.adultCount + data.childCount + data.infantCount;
    if (data.passengers.length !== expected) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Provide details for all ${expected} passenger(s)`,
        path: ["passengers"],
      });
    }
  });

export type CreateBookingValues = z.infer<typeof createBookingSchema>;
