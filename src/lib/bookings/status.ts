import type { BookingStatusCode, TripType } from "@/types/bookings";

// Display label + badge styling per status code. `dot` is the solid marker color
// (used as a leading dot inside the badge and anywhere a compact status cue helps).
export const STATUS_META: Record<
  BookingStatusCode,
  { label: string; badge: string; dot: string }
> = {
  PENDING: {
    label: "Pending",
    badge: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    dot: "bg-zinc-400",
  },
  WAITING_PAYMENT: {
    label: "Waiting Payment",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  PAID: {
    label: "Paid",
    badge: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
    dot: "bg-blue-500",
  },
  ASSIGNED: {
    label: "Assigned",
    badge: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
    dot: "bg-indigo-500",
  },
  ON_PICKUP: {
    label: "On Pickup",
    badge: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
    dot: "bg-purple-500",
  },
  ON_DELIVERY: {
    label: "On Delivery",
    badge: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300",
    dot: "bg-cyan-500",
  },
  COMPLETED: {
    label: "Completed",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  CANCELLED: {
    label: "Cancelled",
    badge: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
    dot: "bg-red-500",
  },
};

export const ALL_STATUSES = Object.keys(STATUS_META) as BookingStatusCode[];

export const VEHICLE_TYPES = ["MOTORCYCLE", "CAR", "VAN", "TRUCK"] as const;

// Display labels for vehicle types (passenger-transport copy).
export const VEHICLE_LABELS: Record<(typeof VEHICLE_TYPES)[number], string> = {
  MOTORCYCLE: "Motorcycle",
  CAR: "Car",
  VAN: "Van",
  TRUCK: "Truck",
};

export function vehicleLabel(type: string): string {
  return VEHICLE_LABELS[type as (typeof VEHICLE_TYPES)[number]] ?? type;
}

// Trip direction labels (route-based ticketing).
export const TRIP_TYPE_LABELS: Record<TripType, string> = {
  ONE_WAY: "One-way",
  RETURN: "Round-trip",
};

export function tripTypeLabel(type: TripType): string {
  return TRIP_TYPE_LABELS[type];
}

// Compact passenger summary, e.g. "2 Adult · 1 Child · 1 Infant".
export function passengerSummary(b: {
  adultCount: number;
  childCount: number;
  infantCount: number;
}): string {
  return `${b.adultCount} Adult · ${b.childCount} Child · ${b.infantCount} Infant`;
}

// Mirrors the backend ALLOWED_TRANSITIONS (booking-status.workflow.ts). The
// post-payment fulfillment stages are optional now (route-based ticketing): a PAID
// booking can advance straight to COMPLETED without a driver step.
export const ALLOWED_NEXT: Record<BookingStatusCode, BookingStatusCode[]> = {
  PENDING: ["WAITING_PAYMENT", "CANCELLED"],
  WAITING_PAYMENT: ["PAID", "CANCELLED"],
  PAID: ["ASSIGNED", "ON_PICKUP", "ON_DELIVERY", "COMPLETED", "CANCELLED"],
  ASSIGNED: ["ON_PICKUP", "ON_DELIVERY", "COMPLETED", "CANCELLED"],
  ON_PICKUP: ["ON_DELIVERY", "COMPLETED", "CANCELLED"],
  ON_DELIVERY: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const TERMINAL_STATUSES: BookingStatusCode[] = ["COMPLETED", "CANCELLED"];

export function statusLabel(code: string): string {
  return STATUS_META[code as BookingStatusCode]?.label ?? code;
}

export function isTerminal(code: string): boolean {
  return TERMINAL_STATUSES.includes(code as BookingStatusCode);
}

// Forward (non-cancel) advance targets the operator can pick via the status
// endpoint. ASSIGNED is excluded: the driver now lives on the route, so the
// per-booking ASSIGNED stage adds nothing — operators advance a PAID booking
// straight to ON_PICKUP / ON_DELIVERY / COMPLETED as needed.
export function advanceTargets(code: string): BookingStatusCode[] {
  return (ALLOWED_NEXT[code as BookingStatusCode] ?? []).filter(
    (s) => s !== "CANCELLED" && s !== "ASSIGNED",
  );
}

export function canCancel(code: string): boolean {
  return (ALLOWED_NEXT[code as BookingStatusCode] ?? []).includes("CANCELLED");
}
