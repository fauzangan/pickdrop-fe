"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getMyJob } from "@/lib/api/driver-jobs";
import { StatusBadge } from "@/components/admin/status-badge";
import { JobStatusPanel } from "@/components/driver/job-status-panel";
import { tripTypeLabel, passengerSummary } from "@/lib/bookings/status";
import { formatDateTime } from "@/lib/format";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">{title}</h2>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1 text-sm">
      <span className="text-zinc-500">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

export default function DriverJobDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const enabled = Number.isFinite(id);

  const jobQuery = useQuery({
    queryKey: ["driver-job", id],
    queryFn: () => getMyJob(id),
    enabled,
  });

  const backLink = (
    <Link href="/driver/jobs" className="text-sm font-medium text-emerald-600 hover:underline">
      ← Kembali ke daftar tugas
    </Link>
  );

  if (jobQuery.isLoading) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-zinc-500">Memuat tugas…</p>
      </div>
    );
  }

  if (jobQuery.isError || !jobQuery.data) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-red-600">Tugas tidak ditemukan.</p>
      </div>
    );
  }

  const job = jobQuery.data;

  return (
    <div className="space-y-5">
      {backLink}

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-xl font-semibold tracking-tight">{job.bookingCode}</h1>
          <p className="mt-1 text-sm text-zinc-500">Berangkat {formatDateTime(job.pickupDate)}</p>
        </div>
        <StatusBadge code={job.status.code} />
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <Card title="Perjalanan">
            <Row label="Asal" value={job.pickupAddress} />
            <Row label="Tujuan" value={job.dropoffAddress} />
            {job.route && <Row label="Armada" value={job.route.vehicleName} />}
            <Row label="Jenis" value={tripTypeLabel(job.tripType)} />
            <Row label="Berangkat" value={formatDateTime(job.pickupDate)} />
            {job.tripType === "RETURN" && job.returnDate && (
              <Row label="Pulang" value={formatDateTime(job.returnDate)} />
            )}
            {job.notes && <Row label="Catatan" value={job.notes} />}
          </Card>

          <Card title="Penumpang">
            <Row label="Nama" value={job.customer.name} />
            <Row label="Telepon" value={job.customer.phone ?? "—"} />
            <Row label="Jumlah" value={passengerSummary(job)} />
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Perbarui status">
            <JobStatusPanel job={job} />
          </Card>
        </div>
      </div>
    </div>
  );
}
