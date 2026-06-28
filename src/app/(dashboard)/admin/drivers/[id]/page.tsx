"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getDriver } from "@/lib/api/drivers";
import { DriverStatusBadge } from "@/components/admin/drivers/driver-status-badge";
import { VerificationControl } from "@/components/admin/drivers/verification-control";
import { DriverStatusControl } from "@/components/admin/drivers/driver-status-control";
import { VehiclesPanel } from "@/components/admin/drivers/vehicles-panel";
import { DriverHistory } from "@/components/admin/drivers/driver-history";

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

export default function AdminDriverDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const enabled = Number.isFinite(id);

  const driverQuery = useQuery({
    queryKey: ["admin-driver", id],
    queryFn: () => getDriver(id),
    enabled,
  });

  const backLink = (
    <Link href="/admin/drivers" className="text-sm font-medium text-emerald-600 hover:underline">
      ← Kembali ke daftar
    </Link>
  );

  if (driverQuery.isLoading) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-zinc-500">Memuat driver…</p>
      </div>
    );
  }

  if (driverQuery.isError || !driverQuery.data) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-red-600">Driver tidak ditemukan.</p>
      </div>
    );
  }

  const driver = driverQuery.data;

  return (
    <div className="space-y-5">
      {backLink}

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{driver.name}</h1>
          <p className="mt-1 text-sm text-zinc-500">{driver.email}</p>
        </div>
        <DriverStatusBadge status={driver.status} />
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <Card title="Profil">
            <Row label="Nama" value={driver.name} />
            <Row label="Email" value={driver.email} />
            <Row label="Telepon" value={driver.phone ?? "—"} />
            <Row label="Nomor SIM" value={driver.licenseNumber ?? "—"} />
          </Card>

          <Card title="Verifikasi">
            <VerificationControl driver={driver} />
          </Card>

          <Card title="Status ketersediaan">
            <DriverStatusControl driver={driver} />
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Kendaraan">
            <VehiclesPanel driver={driver} />
          </Card>

          <Card title="Riwayat perjalanan">
            <DriverHistory items={driver.history} />
          </Card>
        </div>
      </div>
    </div>
  );
}
