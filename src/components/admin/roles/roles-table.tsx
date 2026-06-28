import {
  TableCard,
  Thead,
  Th,
  Tbody,
  Tr,
  tdClass,
  tdAccentClass,
  RowLink,
} from "@/components/data-table";
import type { ManagedRole } from "@/types/roles";
import { permissionLabel } from "@/lib/roles/permissions";

export function RolesTable({ roles }: { roles: ManagedRole[] }) {
  return (
    <TableCard minWidth={820}>
      <Thead>
        <Th>Role</Th>
        <Th>Permission</Th>
        <Th>Pengguna</Th>
        <Th className="text-right">Aksi</Th>
      </Thead>
      <Tbody>
        {roles.map((r, i) => (
          <Tr key={r.id} index={i}>
            <td className={`${tdAccentClass} align-top`}>
              <p className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
                {r.name}
                {r.isSystem && (
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                    Sistem
                  </span>
                )}
              </p>
              {r.description && <p className="mt-0.5 text-xs text-zinc-500">{r.description}</p>}
            </td>
            <td className={`${tdClass} align-top`}>
              {r.permissions.length === 0 ? (
                <span className="text-xs text-zinc-400">Tanpa permission</span>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {r.permissions.map((code) => (
                    <span
                      key={code}
                      title={code}
                      className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                    >
                      {permissionLabel(code)}
                    </span>
                  ))}
                </div>
              )}
            </td>
            <td className={`${tdClass} align-top tabular-nums`}>{r.userCount}</td>
            <td className={`${tdClass} text-right align-top`}>
              <RowLink href={`/admin/roles/${r.id}`}>Kelola</RowLink>
            </td>
          </Tr>
        ))}
      </Tbody>
    </TableCard>
  );
}
