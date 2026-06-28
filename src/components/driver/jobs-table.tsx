import Link from "next/link";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatDateTime } from "@/lib/format";
import type { Booking } from "@/types/bookings";

// Compact, mobile-friendly card list of a driver's jobs (drivers are typically on
// a phone). Each card links to the job detail where the status can be advanced.
export function JobsList({ jobs, emptyText }: { jobs: Booking[]; emptyText: string }) {
  if (jobs.length === 0) {
    return <p className="rounded-lg border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700">{emptyText}</p>;
  }

  return (
    <ul className="space-y-3">
      {jobs.map((job) => (
        <li key={job.id}>
          <Link
            href={`/driver/jobs/${job.id}`}
            className="block rounded-lg border border-zinc-200 p-4 transition-colors hover:border-emerald-500 hover:bg-emerald-50/40 dark:border-zinc-800 dark:hover:bg-emerald-950/20"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs text-zinc-500">{job.bookingCode}</span>
              <StatusBadge code={job.status.code} />
            </div>
            <div className="mt-2 space-y-0.5 text-sm">
              <p className="truncate" title={job.pickupAddress}>
                <span className="text-zinc-400">Jemput:</span> {job.pickupAddress}
              </p>
              <p className="truncate" title={job.dropoffAddress}>
                <span className="text-zinc-400">Tujuan:</span> {job.dropoffAddress}
              </p>
            </div>
            <p className="mt-2 text-xs text-zinc-500">
              Penumpang {job.customer.name} · Jemput {formatDateTime(job.pickupDate)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
