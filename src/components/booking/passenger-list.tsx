import type { Passenger } from "@/types/bookings";

// Read-only list of named passengers on a booking. Shared by the booking success
// screen, the customer's tracking page, and the admin booking detail.
export function PassengerList({ passengers }: { passengers: Passenger[] }) {
  if (!passengers || passengers.length === 0) return null;
  return (
    <ul className="space-y-1.5">
      {passengers.map((p) => (
        <li key={p.id} className="flex items-center gap-2 text-sm">
          <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            {p.title}
          </span>
          <span className="font-medium">{p.fullName}</span>
        </li>
      ))}
    </ul>
  );
}
