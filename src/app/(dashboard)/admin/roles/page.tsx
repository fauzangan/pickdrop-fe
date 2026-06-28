"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listManagedRoles, listPermissions } from "@/lib/api/roles";
import { RolesTable } from "@/components/admin/roles/roles-table";
import { CreateRoleModal } from "@/components/admin/roles/create-role-modal";
import { Pagination } from "@/components/pagination";
import { CountBadge, TableEmpty, TableError, TableSkeleton } from "@/components/data-table";
import { usePagination } from "@/lib/hooks/use-pagination";

export default function AdminRolesPage() {
  const [showCreate, setShowCreate] = useState(false);
  const { page, setPage, pageSize, setPageSize } = usePagination();

  const rolesQuery = useQuery({
    queryKey: ["admin-roles", page, pageSize],
    queryFn: () => listManagedRoles({ page, pageSize }),
    placeholderData: keepPreviousData,
  });
  const permsQuery = useQuery({ queryKey: ["permissions"], queryFn: listPermissions });

  const roles = rolesQuery.data?.data ?? [];
  const meta = rolesQuery.data?.meta;
  const permissions = permsQuery.data ?? [];

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Role Management</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Buat role kustom dan atur permission tiap role secara dinamis. Perubahan permission
            langsung berlaku tanpa perlu login ulang.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          disabled={permissions.length === 0}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
        >
          + Buat Role
        </button>
      </header>

      {rolesQuery.isLoading ? (
        <TableSkeleton columns={4} rows={pageSize <= 10 ? pageSize : 10} minWidth={820} />
      ) : rolesQuery.isError ? (
        <TableError message="Gagal memuat role. Coba muat ulang." />
      ) : roles.length === 0 ? (
        <TableEmpty title="Belum ada role" />
      ) : (
        <div className="space-y-4">
          <CountBadge count={meta?.total ?? roles.length} label="role" />
          <RolesTable roles={roles} />
          {meta && (
            <Pagination meta={meta} onPageChange={setPage} onPageSizeChange={setPageSize} />
          )}
        </div>
      )}

      {showCreate && (
        <CreateRoleModal permissions={permissions} onClose={() => setShowCreate(false)} />
      )}
    </section>
  );
}
