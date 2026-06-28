"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PermissionChecklist } from "./permission-checklist";
import { roleFormSchema, type RoleFormValues } from "@/lib/validations/roles";
import { updateRole, deleteRole } from "@/lib/api/roles";
import { ApiError } from "@/lib/api/client";
import type { ManagedRole, PermissionItem } from "@/types/roles";

const fieldCls =
  "mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900";

export function RoleEditor({
  role,
  permissions,
}: {
  role: ManagedRole;
  permissions: PermissionItem[];
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<string[]>(role.permissions);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: { name: role.name, description: role.description ?? "" },
  });

  const updateMutation = useMutation({
    mutationFn: (values: RoleFormValues) =>
      updateRole(role.id, {
        // System roles can't be renamed — don't send `name` for them.
        ...(role.isSystem ? {} : { name: values.name }),
        description: values.description ?? "",
        permissionCodes: selected,
      }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
      queryClient.invalidateQueries({ queryKey: ["admin-role", role.id] });
      queryClient.invalidateQueries({ queryKey: ["roles"] }); // user-mgmt dropdowns
      setSelected(updated.permissions);
      setSavedMsg("Role tersimpan.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteRole(role.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
      router.push("/admin/roles");
    },
  });

  const toggle = (code: string) => {
    setSavedMsg(null);
    setSelected((s) => (s.includes(code) ? s.filter((c) => c !== code) : [...s, code]));
  };

  const updErr =
    updateMutation.error instanceof ApiError
      ? updateMutation.error.message
      : updateMutation.error
        ? "Gagal menyimpan role."
        : null;
  const delErr =
    deleteMutation.error instanceof ApiError
      ? deleteMutation.error.message
      : deleteMutation.error
        ? "Gagal menghapus role."
        : null;

  const canDelete = !role.isSystem && role.userCount === 0;

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit((v) => {
          setSavedMsg(null);
          updateMutation.mutate(v);
        })}
        className="space-y-4 rounded-lg border border-zinc-200 p-5 dark:border-zinc-800"
        noValidate
      >
        {savedMsg && (
          <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
            {savedMsg}
          </p>
        )}
        {updErr && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-400">
            {updErr}
          </p>
        )}

        <div>
          <label htmlFor="role-name" className="block text-sm font-medium">
            Nama Role
          </label>
          <input
            id="role-name"
            {...register("name")}
            disabled={role.isSystem}
            className={fieldCls}
          />
          {role.isSystem && (
            <p className="mt-1 text-xs text-zinc-500">Role bawaan tidak dapat diganti namanya.</p>
          )}
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="role-desc" className="block text-sm font-medium">
            Deskripsi <span className="text-zinc-400">(opsional)</span>
          </label>
          <input id="role-desc" {...register("description")} className={fieldCls} />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div>
          <p className="text-sm font-medium">Permission</p>
          <p className="mt-0.5 text-xs text-zinc-500">
            Centang permission yang dimiliki role ini. Perubahan langsung berlaku setelah disimpan.
          </p>
          <div className="mt-2">
            <PermissionChecklist permissions={permissions} selected={selected} onToggle={toggle} />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
          >
            {updateMutation.isPending ? "Menyimpan…" : "Simpan perubahan"}
          </button>
        </div>
      </form>

      <div className="rounded-lg border border-red-200 p-5 dark:border-red-900/50">
        <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">Hapus Role</h3>
        {role.isSystem ? (
          <p className="mt-1 text-xs text-zinc-500">Role bawaan tidak dapat dihapus.</p>
        ) : role.userCount > 0 ? (
          <p className="mt-1 text-xs text-zinc-500">
            Role ini masih dipakai {role.userCount} pengguna. Pindahkan mereka ke role lain dulu
            sebelum menghapus.
          </p>
        ) : (
          <p className="mt-1 text-xs text-zinc-500">Tindakan ini permanen dan tidak bisa dibatalkan.</p>
        )}
        {delErr && <p className="mt-2 text-xs text-red-600">{delErr}</p>}

        <div className="mt-3 flex items-center gap-2">
          {confirmDelete ? (
            <>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate()}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {deleteMutation.isPending ? "Menghapus…" : "Ya, hapus role"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                Batal
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={!canDelete}
              onClick={() => setConfirmDelete(true)}
              className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              Hapus role
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
