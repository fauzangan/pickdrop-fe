import type { TripType } from "@/types/bookings";

// Handoff for the public landing "Cari Tiket" funnel → the authenticated booking
// wizard. The landing form can't create a booking (that needs login), so it stashes
// the chosen trip here and routes to /booking; the wizard reads + clears it on mount.
//
// We use sessionStorage (not a URL query) because proxy.ts only preserves the
// pathname in ?redirect= through the login bounce — a query would be dropped.
// Same-tab sessionStorage survives the login redirect.

export const BOOKING_PREFILL_KEY = "pd-booking-prefill";

// The RHF string/number fields the wizard's form expects (CreateBookingValues),
// minus paymentChannelId/notes (chosen inside the wizard).
export interface BookingPrefill {
  routeId: string;
  pickupDate: string; // datetime-local string (matches the wizard's input)
  tripType: TripType;
  returnDate: string;
  adultCount: number;
  childCount: number;
  infantCount: number;
}

export function saveBookingPrefill(data: BookingPrefill): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(BOOKING_PREFILL_KEY, JSON.stringify(data));
  } catch {
    // Storage may be unavailable (private mode / quota) — funnel still works,
    // the user just re-enters the trip in the wizard.
  }
}

export function readBookingPrefill(): BookingPrefill | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(BOOKING_PREFILL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BookingPrefill>;
    if (!parsed || typeof parsed.routeId !== "string") return null;
    return {
      routeId: parsed.routeId,
      pickupDate: parsed.pickupDate ?? "",
      tripType: parsed.tripType === "RETURN" ? "RETURN" : "ONE_WAY",
      returnDate: parsed.returnDate ?? "",
      adultCount: Number(parsed.adultCount) || 1,
      childCount: Number(parsed.childCount) || 0,
      infantCount: Number(parsed.infantCount) || 0,
    };
  } catch {
    return null;
  }
}

export function clearBookingPrefill(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(BOOKING_PREFILL_KEY);
  } catch {
    // ignore
  }
}
