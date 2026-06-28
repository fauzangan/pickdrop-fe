"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listRoutes } from "@/lib/api/routes";
import { RoutesTable } from "@/components/admin/routes/routes-table";
import { RouteFilters } from "@/components/admin/routes/route-filters";
import { RouteFormModal } from "@/components/admin/routes/route-form-modal";
import { Pagination } from "@/components/pagination";
import { CountBadge, TableEmpty, TableError, TableSkeleton } from "@/components/data-table";
import { usePagination } from "@/lib/hooks/use-pagination";
import type { ManagedRoute, RouteFilters as Filters } from "@/types/routes";

export default function AdminRoutesPage() {
  const [filters, setFilters] = useState<Filters>({});
  const { page, setPage, pageSize, setPageSize } = usePagination();
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<ManagedRoute | null>(null);

  const routesQuery = useQuery({
    queryKey: ["admin-routes", filters, page, pageSize],
    queryFn: () => listRoutes({ ...filters, page, pageSize }),
    placeholderData: keepPreviousData,
  });

  const applyFilters = (next: Filters) => {
    setFilters(next);
    setPage(1);
  };

  const routes = routesQuery.data?.data ?? [];
  const meta = routesQuery.data?.meta;

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Route Management</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Kelola rute perjalanan yang bisa dipesan customer — asal, tujuan, kendaraan, dan harga.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
        >
          + Buat Rute
        </button>
      </header>

      <RouteFilters onApply={applyFilters} />

      {routesQuery.isLoading ? (
        <TableSkeleton columns={6} rows={pageSize <= 10 ? pageSize : 10} minWidth={840} />
      ) : routesQuery.isError ? (
        <TableError message="Gagal memuat rute. Coba muat ulang." />
      ) : routes.length === 0 ? (
        <TableEmpty title="Belum ada rute" hint="Buat rute baru atau ubah filter di atas." />
      ) : (
        <div className="space-y-4">
          <CountBadge count={meta?.total ?? routes.length} label="rute" />
          <RoutesTable routes={routes} onEdit={setEditing} />
          {meta && (
            <Pagination meta={meta} onPageChange={setPage} onPageSizeChange={setPageSize} />
          )}
        </div>
      )}

      {showCreate && <RouteFormModal onClose={() => setShowCreate(false)} />}
      {editing && <RouteFormModal route={editing} onClose={() => setEditing(null)} />}
    </section>
  );
}
