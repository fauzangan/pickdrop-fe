"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listUsers } from "@/lib/api/users";
import { listRoles } from "@/lib/api/roles";
import { useAuthStore } from "@/lib/auth/store";
import { UserFilters } from "@/components/admin/users/user-filters";
import { UsersTable } from "@/components/admin/users/users-table";
import { CreateUserModal } from "@/components/admin/users/create-user-modal";
import { ResetPasswordModal } from "@/components/admin/users/reset-password-modal";
import { Pagination } from "@/components/pagination";
import { CountBadge, TableEmpty, TableError, TableSkeleton } from "@/components/data-table";
import { usePagination } from "@/lib/hooks/use-pagination";
import type { ManagedUser, UserFilters as Filters } from "@/types/users";

export default function AdminUsersPage() {
  const currentUserId = useAuthStore((state) => state.user?.id);
  const [filters, setFilters] = useState<Filters>({});
  const { page, setPage, pageSize, setPageSize } = usePagination();
  const [showCreate, setShowCreate] = useState(false);
  const [resetTarget, setResetTarget] = useState<ManagedUser | null>(null);

  const usersQuery = useQuery({
    queryKey: ["admin-users", filters, page, pageSize],
    queryFn: () => listUsers({ ...filters, page, pageSize }),
    placeholderData: keepPreviousData,
  });
  const rolesQuery = useQuery({ queryKey: ["roles"], queryFn: listRoles });

  // Filter changes reset to the first page.
  const applyFilters = (next: Filters) => {
    setFilters(next);
    setPage(1);
  };

  const users = usersQuery.data?.data ?? [];
  const meta = usersQuery.data?.meta;
  const roles = rolesQuery.data ?? [];

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">User Management</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Kelola akun pengguna — buat, tangguhkan, atur role, dan reset password.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          disabled={roles.length === 0}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
        >
          + Tambah User
        </button>
      </header>

      <UserFilters roles={roles} onApply={applyFilters} />

      {usersQuery.isLoading ? (
        <TableSkeleton columns={6} rows={pageSize <= 10 ? pageSize : 10} minWidth={860} />
      ) : usersQuery.isError ? (
        <TableError message="Gagal memuat user. Coba muat ulang." />
      ) : users.length === 0 ? (
        <TableEmpty
          title="Tidak ada user yang cocok"
          hint="Coba ubah atau atur ulang filter di atas."
        />
      ) : (
        <div className="space-y-4">
          <CountBadge count={meta?.total ?? users.length} label="user" />
          <UsersTable
            users={users}
            roles={roles}
            currentUserId={currentUserId}
            onResetPassword={setResetTarget}
          />
          {meta && (
            <Pagination meta={meta} onPageChange={setPage} onPageSizeChange={setPageSize} />
          )}
        </div>
      )}

      {showCreate && <CreateUserModal roles={roles} onClose={() => setShowCreate(false)} />}
      {resetTarget && (
        <ResetPasswordModal user={resetTarget} onClose={() => setResetTarget(null)} />
      )}
    </section>
  );
}
