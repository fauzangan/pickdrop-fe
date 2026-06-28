import type { Booking, BookingStatusCode } from "@/types/bookings";
import type { DriverSettableStatus } from "@/lib/api/driver-jobs";

// Driver-facing job helpers. The driver progresses their own job forward along the
// active-job portion of the lifecycle; this mirrors the backend
// DRIVER_ALLOWED_TRANSITIONS (booking-status.workflow.ts) — keep in sync.

// The single forward action available from each status, with fixed-route ferry
// copy (PickDrop carries passengers on scheduled routes). A PAID booking is
// already actionable (the ASSIGNED stage is optional now). A status with no entry
// here has no driver action (not yet paid, or terminal).
export const DRIVER_ADVANCE: Partial<
  Record<BookingStatusCode, { to: DriverSettableStatus; label: string; hint: string }>
> = {
  PAID: {
    to: "ON_PICKUP",
    label: "Mulai boarding",
    hint: "Tekan saat penumpang mulai naik ke armada.",
  },
  ASSIGNED: {
    to: "ON_PICKUP",
    label: "Mulai boarding",
    hint: "Tekan saat penumpang mulai naik ke armada.",
  },
  ON_PICKUP: {
    to: "ON_DELIVERY",
    label: "Berangkat",
    hint: "Tekan saat armada berangkat menuju tujuan.",
  },
  ON_DELIVERY: {
    to: "COMPLETED",
    label: "Tiba di tujuan",
    hint: "Tekan setelah penumpang tiba di tujuan.",
  },
};

export function nextAction(code: string) {
  return DRIVER_ADVANCE[code as BookingStatusCode] ?? null;
}

export interface GroupedJobs {
  assigned: Booking[]; // paid, awaiting departure (boarding not started)
  active: Booking[]; // boarding / en route
  history: Booking[]; // completed / cancelled
}

// Splits a driver's jobs into the three views (Akan berangkat / Aktif / Riwayat).
// A PAID booking is ready for boarding (the ASSIGNED stage is optional now);
// cancelled jobs land in history alongside completed.
export function groupJobs(jobs: Booking[]): GroupedJobs {
  const group: GroupedJobs = { assigned: [], active: [], history: [] };
  for (const job of jobs) {
    const code = job.status.code as BookingStatusCode;
    if (code === "PAID" || code === "ASSIGNED") group.assigned.push(job);
    else if (code === "ON_PICKUP" || code === "ON_DELIVERY") group.active.push(job);
    else if (code === "COMPLETED" || code === "CANCELLED") group.history.push(job);
    // Pre-payment statuses (PENDING/WAITING_PAYMENT) aren't yet a driver's concern.
  }
  return group;
}
