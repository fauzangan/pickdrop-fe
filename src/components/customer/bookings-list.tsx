import Link from "next/link";
import { StatusBadge } from "@/components/admin/status-badge";
import { tripTypeLabel } from "@/lib/bookings/status";
import { formatDateTime } from "@/lib/format";
import type { Booking } from "@/types/bookings";

// Compact, mobile-friendly card list of the customer's own bookings. Each card
// links to the tracking/detail page.
export function BookingsList({
  bookings,
  emptyText,
}: {
  bookings: Booking[];
  emptyText: string;
}) {
  if (bookings.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
        {emptyText}
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {bookings.map((booking) => (
        <li key={booking.id}>
          <Link
            href={`/my-bookings/${booking.id}`}
            className="block rounded-lg border border-zinc-200 p-4 transition-colors hover:border-emerald-500 hover:bg-emerald-50/40 dark:border-zinc-800 dark:hover:bg-emerald-950/20"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs text-zinc-500">{booking.bookingCode}</span>
              <StatusBadge code={booking.status.code} />
            </div>
            <div className="mt-2 space-y-0.5 text-sm">
              <p className="truncate" title={booking.pickupAddress}>
                <span className="text-zinc-400">From:</span> {booking.pickupAddress}
              </p>
              <p className="truncate" title={booking.dropoffAddress}>
                <span className="text-zinc-400">To:</span> {booking.dropoffAddress}
              </p>
            </div>
            <p className="mt-2 text-xs text-zinc-500">
              {tripTypeLabel(booking.tripType)} · Departs {formatDateTime(booking.pickupDate)}
              {booking.driver ? ` · Driver ${booking.driver.name}` : ""}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
