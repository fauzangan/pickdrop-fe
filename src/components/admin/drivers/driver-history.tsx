import Link from "next/link";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatDateTime } from "@/lib/format";
import type { DriverHistoryItem } from "@/types/drivers";

export function DriverHistory({ items }: { items: DriverHistoryItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-zinc-500">Belum ada riwayat perjalanan.</p>;
  }

  return (
    <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between gap-3 py-2">
          <div className="min-w-0">
            <Link
              href={`/admin/bookings/${item.id}`}
              className="font-mono text-sm font-medium text-emerald-600 hover:underline"
            >
              {item.bookingCode}
            </Link>
            <p className="text-xs text-zinc-500">Jadwal jemput {formatDateTime(item.pickupDate)}</p>
          </div>
          <StatusBadge code={item.status.code} />
        </li>
      ))}
    </ul>
  );
}
