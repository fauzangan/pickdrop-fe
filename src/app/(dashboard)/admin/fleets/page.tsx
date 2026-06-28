"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listFleets } from "@/lib/api/fleets";
import { FleetsTable } from "@/components/admin/fleets/fleets-table";
import { FleetFilters } from "@/components/admin/fleets/fleet-filters";
import { FleetFormModal } from "@/components/admin/fleets/fleet-form-modal";
import { Pagination } from "@/components/pagination";
import { CountBadge, TableEmpty, TableError, TableSkeleton } from "@/components/data-table";
import { usePagination } from "@/lib/hooks/use-pagination";
import type { ManagedFleet, FleetFilters as Filters } from "@/types/fleets";

export default function AdminFleetsPage() {
  const [filters, setFilters] = useState<Filters>({});
  const { page, setPage, pageSize, setPageSize } = usePagination();
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<ManagedFleet | null>(null);

  const fleetsQuery = useQuery({
    queryKey: ["admin-fleets", filters, page, pageSize],
    queryFn: () => listFleets({ ...filters, page, pageSize }),
    placeholderData: keepPreviousData,
  });

  const applyFilters = (next: Filters) => {
    setFilters(next);
    setPage(1);
  };

  const fleets = fleetsQuery.data?.data ?? [];
  const meta = fleetsQuery.data?.meta;

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Vehicle Management</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Kelola kendaraan (armada) — nama, tipe, dan deskripsi. Dipakai saat membuat rute.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
        >
          + Buat Kendaraan
        </button>
      </header>

      <FleetFilters onApply={applyFilters} />

      {fleetsQuery.isLoading ? (
        <TableSkeleton columns={4} rows={pageSize <= 10 ? pageSize : 10} minWidth={760} />
      ) : fleetsQuery.isError ? (
        <TableError message="Gagal memuat kendaraan. Coba muat ulang." />
      ) : fleets.length === 0 ? (
        <TableEmpty title="Belum ada kendaraan" hint="Buat kendaraan baru atau ubah filter di atas." />
      ) : (
        <div className="space-y-4">
          <CountBadge count={meta?.total ?? fleets.length} label="kendaraan" />
          <FleetsTable fleets={fleets} onEdit={setEditing} />
          {meta && (
            <Pagination meta={meta} onPageChange={setPage} onPageSizeChange={setPageSize} />
          )}
        </div>
      )}

      {showCreate && <FleetFormModal onClose={() => setShowCreate(false)} />}
      {editing && <FleetFormModal fleet={editing} onClose={() => setEditing(null)} />}
    </section>
  );
}
