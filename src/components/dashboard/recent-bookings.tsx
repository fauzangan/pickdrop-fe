"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { listManagedBookings } from "@/lib/api/bookings";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatDateTime } from "@/lib/format";

const RECENT_LIMIT = 5;

const TH =
  "px-6 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500";

// Operator-only activity feed: the most recent bookings across all customers.
// Reuses the existing operator list endpoint (newest-first) — no backend change.
export function RecentBookings() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard-recent-bookings"],
    queryFn: () => listManagedBookings({ page: 1, pageSize: RECENT_LIMIT }),
  });

  const recent = data?.data ?? [];

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        Booking Terakhir
      </h2>

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        {isLoading ? (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse bg-zinc-50 dark:bg-zinc-900" />
            ))}
          </div>
        ) : isError ? (
          <p className="p-6 text-sm text-red-600">Gagal memuat booking terbaru.</p>
        ) : recent.length === 0 ? (
          <p className="p-6 text-sm text-zinc-500">Belum ada booking.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
                  <th className={TH}>ID Booking</th>
                  <th className={TH}>Pelanggan</th>
                  <th className={TH}>Rute</th>
                  <th className={TH}>Status</th>
                  <th className={TH}>Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {recent.map((b) => (
                  <tr
                    key={b.id}
                    className="transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/40"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/bookings/${b.id}`}
                        className="font-mono text-sm font-semibold text-emerald-600 hover:underline"
                      >
                        {b.bookingCode}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {b.customer.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-500">
                      <span
                        className="block max-w-[240px] truncate"
                        title={`${b.pickupAddress} → ${b.dropoffAddress}`}
                      >
                        {b.pickupAddress} → {b.dropoffAddress}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge code={b.status.code} />
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-zinc-500">
                      {formatDateTime(b.pickupDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-zinc-200 px-6 py-3 text-right dark:border-zinc-800">
          <Link
            href="/admin/bookings"
            className="text-sm font-medium text-emerald-600 hover:underline"
          >
            Lihat Semua Booking →
          </Link>
        </div>
      </div>
    </div>
  );
}
