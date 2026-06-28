"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listDrivers } from "@/lib/api/drivers";
import { DriverFilters } from "@/components/admin/drivers/driver-filters";
import { DriversTable } from "@/components/admin/drivers/drivers-table";
import { CreateDriverProfileModal } from "@/components/admin/drivers/create-driver-profile-modal";
import { Pagination } from "@/components/pagination";
import { CountBadge, TableEmpty, TableError, TableSkeleton } from "@/components/data-table";
import { usePagination } from "@/lib/hooks/use-pagination";
import type { DriverFilters as Filters } from "@/types/drivers";

export default function AdminDriversPage() {
  const [filters, setFilters] = useState<Filters>({});
  const { page, setPage, pageSize, setPageSize } = usePagination();
  const [showCreate, setShowCreate] = useState(false);

  const driversQuery = useQuery({
    queryKey: ["admin-drivers", filters, page, pageSize],
    queryFn: () => listDrivers({ ...filters, page, pageSize }),
    placeholderData: keepPreviousData,
  });

  const applyFilters = (next: Filters) => {
    setFilters(next);
    setPage(1);
  };

  const drivers = driversQuery.data?.data ?? [];
  const meta = driversQuery.data?.meta;

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Driver Management</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Kelola driver — verifikasi, kendaraan, status, dan riwayat perjalanan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
        >
          + Tambah profil driver
        </button>
      </header>

      <DriverFilters onApply={applyFilters} />

      {driversQuery.isLoading ? (
        <TableSkeleton columns={7} rows={pageSize <= 10 ? pageSize : 10} minWidth={820} />
      ) : driversQuery.isError ? (
        <TableError message="Gagal memuat driver. Coba muat ulang." />
      ) : drivers.length === 0 ? (
        <TableEmpty
          title="Tidak ada driver yang cocok"
          hint="Coba ubah atau atur ulang filter di atas."
        />
      ) : (
        <div className="space-y-4">
          <CountBadge count={meta?.total ?? drivers.length} label="driver" />
          <DriversTable drivers={drivers} />
          {meta && (
            <Pagination meta={meta} onPageChange={setPage} onPageSizeChange={setPageSize} />
          )}
        </div>
      )}

      {showCreate && <CreateDriverProfileModal onClose={() => setShowCreate(false)} />}
    </section>
  );
}
