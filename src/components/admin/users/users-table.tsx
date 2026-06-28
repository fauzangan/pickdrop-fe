"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateUserRole, updateUserStatus } from "@/lib/api/users";
import { USER_STATUS_META, userStatusLabel } from "@/lib/users/status";
import { formatDateTime } from "@/lib/format";
import { ApiError } from "@/lib/api/client";
import {
  TableCard,
  Thead,
  Th,
  Tbody,
  Tr,
  tdClass,
  tdAccentClass,
  initials,
} from "@/components/data-table";
import type { ManagedUser, RoleOption } from "@/types/users";

export function UsersTable({
  users,
  roles,
  currentUserId,
  onResetPassword,
}: {
  users: ManagedUser[];
  roles: RoleOption[];
  currentUserId: number | undefined;
  onResetPassword: (user: ManagedUser) => void;
}) {
  return (
    <TableCard minWidth={860}>
      <Thead>
        <Th>Nama</Th>
        <Th>Kontak</Th>
        <Th>Role</Th>
        <Th>Status</Th>
        <Th>Login terakhir</Th>
        <Th className="text-right">Aksi</Th>
      </Thead>
      <Tbody>
        {users.map((u, i) => (
          <UserRow
            key={u.id}
            index={i}
            user={u}
            roles={roles}
            isSelf={u.id === currentUserId}
            onResetPassword={onResetPassword}
          />
        ))}
      </Tbody>
    </TableCard>
  );
}

function UserRow({
  index,
  user,
  roles,
  isSelf,
  onResetPassword,
}: {
  index: number;
  user: ManagedUser;
  roles: RoleOption[];
  isSelf: boolean;
  onResetPassword: (user: ManagedUser) => void;
}) {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-users"] });

  const roleMutation = useMutation({
    mutationFn: (roleId: number) => updateUserRole(user.id, roleId),
    onSuccess: invalidate,
  });
  const statusMutation = useMutation({
    mutationFn: (next: ManagedUser["status"]) => updateUserStatus(user.id, next),
    onSuccess: invalidate,
  });

  const busy = roleMutation.isPending || statusMutation.isPending;
  const isActive = user.status === "ACTIVE";
  const badge = USER_STATUS_META[user.status].badge;

  const error =
    (roleMutation.error ?? statusMutation.error) instanceof ApiError
      ? (roleMutation.error ?? statusMutation.error)?.message
      : null;

  return (
    <Tr index={index}>
      <td className={tdAccentClass}>
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            {initials(user.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
              {user.name}
              {isSelf && <span className="ml-2 text-xs text-zinc-400">(Anda)</span>}
            </p>
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
          </div>
        </div>
      </td>
      <td className={tdClass}>
        <p>{user.email}</p>
        <p className="text-xs text-zinc-500">{user.phone ?? "—"}</p>
      </td>
      <td className={tdClass}>
        <select
          value={user.role.id}
          disabled={isSelf || busy}
          onChange={(e) => roleMutation.mutate(Number(e.target.value))}
          className="rounded-md border border-zinc-300 px-2 py-1 text-sm outline-none focus:border-emerald-500 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900"
          title={isSelf ? "Tidak bisa mengubah role sendiri" : undefined}
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </td>
      <td className={tdClass}>
        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${badge}`}>
          {userStatusLabel(user.status)}
        </span>
      </td>
      <td className={`${tdClass} whitespace-nowrap text-xs text-zinc-600 dark:text-zinc-300`}>
        {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "—"}
      </td>
      <td className={tdClass}>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={isSelf || busy}
            onClick={() => statusMutation.mutate(isActive ? "SUSPENDED" : "ACTIVE")}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
              isActive
                ? "border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-400 dark:hover:bg-amber-950/30"
                : "border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
            }`}
            title={isSelf ? "Tidak bisa mengubah status sendiri" : undefined}
          >
            {isActive ? "Tangguhkan" : "Aktifkan"}
          </button>
          <button
            type="button"
            onClick={() => onResetPassword(user)}
            className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Reset password
          </button>
        </div>
      </td>
    </Tr>
  );
}
