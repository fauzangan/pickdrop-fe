import { DRIVER_STATUS_META } from "@/lib/drivers/status";
import { vehicleLabel } from "@/lib/bookings/status";
import type { TrackingDriver } from "@/types/tracking";

// Driver info on the customer tracking page: who's driving, their live status,
// and the vehicle. Null until an operator assigns a driver.
export function TrackingDriverCard({ driver }: { driver: TrackingDriver | null }) {
  if (!driver) {
    return (
      <p className="text-sm text-zinc-500">
        No driver assigned yet. We&apos;ll assign a driver once payment is confirmed.
      </p>
    );
  }

  const meta = DRIVER_STATUS_META[driver.status];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">{driver.name}</span>
        <span
          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
        >
          {meta.label}
        </span>
      </div>
      {driver.vehicle ? (
        <div className="flex justify-between gap-4 text-sm">
          <span className="text-zinc-500">Vehicle</span>
          <span className="text-right font-medium">
            {driver.vehicle.plateNumber} · {vehicleLabel(driver.vehicle.type)}
          </span>
        </div>
      ) : (
        <p className="text-sm text-zinc-500">Vehicle not set yet.</p>
      )}
    </div>
  );
}
