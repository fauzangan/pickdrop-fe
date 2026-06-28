import { StatusBadge } from "./status-badge";
import { formatDateTime } from "@/lib/format";
import type { StatusHistoryItem } from "@/types/bookings";

export function StatusTimeline({ items }: { items: StatusHistoryItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-zinc-500">No status history yet.</p>;
  }

  return (
    <ol className="space-y-4">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3">
          <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge code={item.toStatus.code} />
              {item.fromStatus && (
                <span className="text-xs text-zinc-400">
                  from {item.fromStatus.name}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              {formatDateTime(item.createdAt)}
              {item.changedBy ? ` · by ${item.changedBy.name}` : " · system"}
            </p>
            {item.note && (
              <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">{item.note}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
