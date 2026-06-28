import type { TripType } from "@/types/bookings";

// Fare preview for the booking wizard, MIRRORING the backend source of truth
// (REPOS/backend/src/modules/bookings/fare.ts) which sets Booking.totalFare at
// creation. A route's price is the per-passenger, one-way fare. Adults & children
// pay full price, infants travel free, and a RETURN trip doubles the subtotal.
//
// Minimum-charge rule (Boss decision): every booking is charged for at least
// MIN_BILLABLE_PASSENGERS passengers — a lone traveller is still priced as 2.
export const MIN_BILLABLE_PASSENGERS = 2;

export interface FareInput {
  adultCount: number;
  childCount: number;
  infantCount: number;
  tripType: TripType;
}

// Billable head count: adults + children (infants free), floored to the
// minimum-charge rule so a single traveller is still billed for 2 seats.
export function billablePassengers(adultCount: number, childCount: number): number {
  return Math.max(adultCount + childCount, MIN_BILLABLE_PASSENGERS);
}

export function computeFare(routePrice: number, input: FareInput): number {
  const billable = billablePassengers(input.adultCount, input.childCount);
  return routePrice * billable * (input.tripType === "RETURN" ? 2 : 1);
}
