import { z } from "zod";
import { TRIP_TYPES, passengerSchema } from "./customer-booking";

// Mirrors the backend CreateGuestBookingSchema
// (REPOS/backend/src/modules/bookings/bookings.schemas.ts). A logged-out visitor
// books a route with contact details + a named passenger per traveller. routeId /
// paymentChannelId are kept as strings for the <select>/radio and converted on
// submit (RHF doesn't valueAsNumber those cleanly).
export const guestBookingSchema = z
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
    contact: z.object({
      fullName: z.string().min(1, "Full name is required").max(100),
      email: z.string().email("Enter a valid email"),
      phone: z.string().min(5, "Enter a valid phone number").max(20),
      gender: z.string().min(1, "Select a gender"),
      address: z.string().min(1, "Home address is required").max(500),
      nationality: z.string().min(1, "Nationality is required").max(100),
    }),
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

export type GuestBookingValues = z.infer<typeof guestBookingSchema>;
