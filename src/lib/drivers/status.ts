import type { DriverStatus } from "@/types/bookings";

// Badge styling + labels for driver availability statuses
// (mirrors the booking StatusBadge approach).
export const DRIVER_STATUS_META: Record<DriverStatus, { label: string; badge: string }> = {
  AVAILABLE: {
    label: "Available",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400",
  },
  ON_JOB: {
    label: "On a job",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400",
  },
  OFF_DUTY: {
    label: "Off duty",
    badge: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  },
};

export const DRIVER_STATUSES: DriverStatus[] = ["AVAILABLE", "ON_JOB", "OFF_DUTY"];

export function driverStatusLabel(status: DriverStatus): string {
  return DRIVER_STATUS_META[status]?.label ?? status;
}
