import { StatusBadge } from "./status-badge";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { tripTypeLabel } from "@/lib/bookings/status";
import { routeVehicleLabel } from "@/lib/routes/vehicle-types";
import {
  TableCard,
  Thead,
  Th,
  Tbody,
  Tr,
  tdClass,
  tdAccentClass,
  RowLink,
  initials,
} from "@/components/data-table";
import type { Booking } from "@/types/bookings";

export function BookingsTable({ bookings }: { bookings: Booking[] }) {
  return (
    <TableCard minWidth={940}>
      <Thead>
        <Th>Kode</Th>
        <Th>Penumpang</Th>
        <Th>Rute</Th>
        <Th>Status</Th>
        <Th>Nama Kendaraan</Th>
        <Th>Jadwal jemput</Th>
        <Th className="text-right">Tarif</Th>
        <Th className="text-right">
          <span className="sr-only">Aksi</span>
        </Th>
      </Thead>
      <Tbody>
        {bookings.map((b, i) => (
          <Tr key={b.id} index={i}>
            {/* Booking code — a ticket-stub chip */}
            <td className={tdAccentClass}>
              <span className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
                {b.bookingCode}
              </span>
            </td>

            {/* Passenger */}
            <td className={tdClass}>
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  {initials(b.customer.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                    {b.customer.name}
                  </p>
                  <p className="truncate text-xs text-zinc-500">
                    {b.customer.phone ?? b.customer.email}
                  </p>
                </div>
              </div>
            </td>

            {/* Route — origin → destination journey line */}
            <td className={`${tdClass} max-w-[260px]`}>
              <div className="flex gap-3">
                <div className="relative flex flex-col items-center justify-between py-1">
                  <span
                    className="z-10 h-2.5 w-2.5 rounded-full border-2 border-emerald-500 bg-white dark:bg-zinc-950"
                    aria-hidden
                  />
                  <span
                    className="absolute inset-y-1 left-1/2 z-0 w-px -translate-x-1/2 bg-zinc-200 dark:bg-zinc-700"
                    aria-hidden
                  />
                  <PinIcon className="z-10 h-3.5 w-3.5 text-rose-500" />
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <p className="truncate text-zinc-800 dark:text-zinc-200" title={b.pickupAddress}>
                    {b.pickupAddress}
                  </p>
                  <p
                    className="truncate text-zinc-500 dark:text-zinc-400"
                    title={b.dropoffAddress}
                  >
                    {b.dropoffAddress}
                  </p>
                </div>
              </div>
              <span className="ml-6 mt-2 inline-block rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                {tripTypeLabel(b.tripType)}
              </span>
            </td>

            {/* Status */}
            <td className={tdClass}>
              <StatusBadge code={b.status.code} />
            </td>

            {/* Vehicle name (from the booked route) */}
            <td className={tdClass}>
              {b.route ? (
                <span className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <VehicleIcon className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{b.route.vehicleName}</span>
                    <span className="block truncate text-[11px] text-zinc-500">
                      {routeVehicleLabel(b.route.vehicleType)}
                    </span>
                  </span>
                </span>
              ) : (
                <span className="text-xs italic text-zinc-400">—</span>
              )}
            </td>

            {/* Pickup schedule */}
            <td className={`${tdClass} whitespace-nowrap text-xs text-zinc-600 dark:text-zinc-300`}>
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon className="h-3.5 w-3.5 text-zinc-400" />
                {formatDateTime(b.pickupDate)}
              </span>
            </td>

            {/* Fare */}
            <td
              className={`${tdClass} whitespace-nowrap text-right font-semibold tabular-nums text-zinc-900 dark:text-zinc-100`}
            >
              {formatRupiah(b.totalFare)}
            </td>

            {/* Action */}
            <td className={`${tdClass} text-right`}>
              <RowLink href={`/admin/bookings/${b.id}`}>Kelola</RowLink>
            </td>
          </Tr>
        ))}
      </Tbody>
    </TableCard>
  );
}

function PinIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10Z" />
      <circle cx="12" cy="11" r="2.2" />
    </svg>
  );
}

function VehicleIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3 13l2-5a2 2 0 0 1 1.9-1.3h10.2A2 2 0 0 1 19 8l2 5" />
      <path d="M5 17h14" />
      <path d="M3 13h18v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <circle cx="7.5" cy="17.5" r="1.5" />
      <circle cx="16.5" cy="17.5" r="1.5" />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
