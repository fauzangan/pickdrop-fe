import { STATUS_META, statusLabel } from "@/lib/bookings/status";
import type { BookingStatusCode } from "@/types/bookings";

export function StatusBadge({ code }: { code: string }) {
  const meta = STATUS_META[code as BookingStatusCode];
  const badge =
    meta?.badge ?? "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
  const dot = meta?.dot ?? "bg-zinc-400";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden />
      {statusLabel(code)}
    </span>
  );
}
