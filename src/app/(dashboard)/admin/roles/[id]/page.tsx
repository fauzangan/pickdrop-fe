"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getRole, listPermissions } from "@/lib/api/roles";
import { RoleEditor } from "@/components/admin/roles/role-editor";

export default function AdminRoleDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const enabled = Number.isFinite(id);

  const roleQuery = useQuery({
    queryKey: ["admin-role", id],
    queryFn: () => getRole(id),
    enabled,
  });
  const permsQuery = useQuery({ queryKey: ["permissions"], queryFn: listPermissions });

  const backLink = (
    <Link href="/admin/roles" className="text-sm font-medium text-emerald-600 hover:underline">
      ← Kembali ke daftar
    </Link>
  );

  if (roleQuery.isLoading || permsQuery.isLoading) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-zinc-500">Memuat role…</p>
      </div>
    );
  }

  if (roleQuery.isError || !roleQuery.data || !permsQuery.data) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-red-600">Role tidak ditemukan.</p>
      </div>
    );
  }

  const role = roleQuery.data;

  return (
    <div className="space-y-5">
      {backLink}

      <header>
        <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          {role.name}
          {role.isSystem && (
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              Sistem
            </span>
          )}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Atur permission role ini. {role.userCount} pengguna memakai role ini.
        </p>
      </header>

      {/* key forces a fresh form mount when navigating between roles */}
      <RoleEditor key={role.id} role={role} permissions={permsQuery.data} />
    </div>
  );
}
