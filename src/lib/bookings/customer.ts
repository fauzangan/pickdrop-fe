import type { Booking, BookingStatusCode } from "@/types/bookings";
import { isTerminal } from "./status";

// Split a customer's bookings into the active trip(s) vs. finished history.
// Active = anything not yet COMPLETED/CANCELLED (mirrors the backend terminal set).
export function groupBookings(bookings: Booking[]): {
  active: Booking[];
  history: Booking[];
} {
  const active: Booking[] = [];
  const history: Booking[] = [];
  for (const b of bookings) {
    (isTerminal(b.status.code) ? history : active).push(b);
  }
  return { active, history };
}

// Customer-facing labels for the happy-path progress stepper. Mirrors the backend
// PROGRESS_SEQUENCE (booking-status.workflow.ts) — 7 steps, PENDING→COMPLETED —
// which is what `progress.currentStep`/`totalSteps` are computed against.
// Fixed-route ferry copy. The middle fulfillment steps are optional now, so a
// booking can reach "Selesai" without passing through them (they'll show as passed).
export const TRACKING_STEPS: { code: BookingStatusCode; label: string }[] = [
  { code: "PENDING", label: "Order created" },
  { code: "WAITING_PAYMENT", label: "Awaiting payment" },
  { code: "PAID", label: "Payment received" },
  { code: "ASSIGNED", label: "Vehicle prepared" },
  { code: "ON_PICKUP", label: "Passenger boarding" },
  { code: "ON_DELIVERY", label: "On the way" },
  { code: "COMPLETED", label: "Arrived at destination" },
];
