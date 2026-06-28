import { DRIVER_STATUS_META, driverStatusLabel } from "@/lib/drivers/status";
import type { DriverStatus } from "@/types/bookings";

export function DriverStatusBadge({ status }: { status: DriverStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${DRIVER_STATUS_META[status].badge}`}
    >
      {driverStatusLabel(status)}
    </span>
  );
}

export function VerifiedBadge({ verified }: { verified: boolean }) {
  return verified ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
      ✓ Terverifikasi
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-400">
      Belum verifikasi
    </span>
  );
}
