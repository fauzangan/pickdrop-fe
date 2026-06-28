import { DriverStatusBadge, VerifiedBadge } from "./driver-status-badge";
import {
  TableCard,
  Thead,
  Th,
  Tbody,
  Tr,
  tdClass,
  tdAccentClass,
  RowLink,
  initials,
} from "@/components/data-table";
import type { ManagedDriver } from "@/types/drivers";

export function DriversTable({ drivers }: { drivers: ManagedDriver[] }) {
  return (
    <TableCard minWidth={820}>
      <Thead>
        <Th>Nama</Th>
        <Th>Kontak</Th>
        <Th>No. SIM</Th>
        <Th>Status</Th>
        <Th>Verifikasi</Th>
        <Th>Kendaraan</Th>
        <Th className="text-right">Aksi</Th>
      </Thead>
      <Tbody>
        {drivers.map((d, i) => (
          <Tr key={d.id} index={i}>
            <td className={tdAccentClass}>
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  {initials(d.name)}
                </span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{d.name}</span>
              </div>
            </td>
            <td className={tdClass}>
              <p>{d.email}</p>
              <p className="text-xs text-zinc-500">{d.phone ?? "—"}</p>
            </td>
            <td className={`${tdClass} font-mono text-xs`}>{d.licenseNumber ?? "—"}</td>
            <td className={tdClass}>
              <DriverStatusBadge status={d.status} />
            </td>
            <td className={tdClass}>
              <VerifiedBadge verified={d.isVerified} />
            </td>
            <td className={`${tdClass} text-xs text-zinc-500`}>
              {d.vehicles.length > 0 ? `${d.vehicles.length} kendaraan` : "—"}
            </td>
            <td className={`${tdClass} text-right`}>
              <RowLink href={`/admin/drivers/${d.id}`}>Detail</RowLink>
            </td>
          </Tr>
        ))}
      </Tbody>
    </TableCard>
  );
}
