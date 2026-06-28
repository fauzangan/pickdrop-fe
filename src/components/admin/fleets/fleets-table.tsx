"use client";

import { useState } from "react";
import Image from "next/image";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteFleet } from "@/lib/api/fleets";
import { ApiError } from "@/lib/api/client";
import { mediaUrl } from "@/lib/config";
import { BusIcon } from "@/components/dashboard/icons";
import {
  TableCard,
  Thead,
  Th,
  Tbody,
  Tr,
  tdClass,
  tdAccentClass,
} from "@/components/data-table";
import { VehicleCell } from "@/components/admin/routes/vehicle-cell";
import type { ManagedFleet } from "@/types/fleets";

export function FleetsTable({
  fleets,
  onEdit,
}: {
  fleets: ManagedFleet[];
  onEdit: (fleet: ManagedFleet) => void;
}) {
  return (
    <TableCard minWidth={820}>
      <Thead>
        <Th>Foto</Th>
        <Th>Kendaraan</Th>
        <Th>Deskripsi</Th>
        <Th>Status</Th>
        <Th className="text-right">Aksi</Th>
      </Thead>
      <Tbody>
        {fleets.map((fleet, i) => (
          <FleetRow key={fleet.id} index={i} fleet={fleet} onEdit={onEdit} />
        ))}
      </Tbody>
    </TableCard>
  );
}

// Small photo preview (or a neutral placeholder when the vehicle has no photo yet).
function FleetThumb({ fleet }: { fleet: ManagedFleet }) {
  const photo = mediaUrl(fleet.photoUrl);
  return (
    <div className="relative h-11 w-16 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
      {photo ? (
        <Image src={photo} alt={fleet.name} fill sizes="64px" className="object-cover" unoptimized />
      ) : (
        <span className="grid h-full w-full place-items-center text-zinc-300 dark:text-zinc-600">
          <BusIcon className="h-5 w-5" />
        </span>
      )}
    </div>
  );
}

function FleetRow({
  index,
  fleet,
  onEdit,
}: {
  index: number;
  fleet: ManagedFleet;
  onEdit: (fleet: ManagedFleet) => void;
}) {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => deleteFleet(fleet.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-fleets"] }),
  });

  const error = deleteMutation.error instanceof ApiError ? deleteMutation.error.message : null;

  return (
    <Tr index={index}>
      <td className={tdAccentClass}>
        <FleetThumb fleet={fleet} />
      </td>
      <td className={tdClass}>
        <VehicleCell name={fleet.name} type={fleet.type} />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </td>
      <td className={tdClass}>
        {fleet.description ? (
          <span className="block max-w-[320px] truncate text-zinc-600 dark:text-zinc-400" title={fleet.description}>
            {fleet.description}
          </span>
        ) : (
          <span className="text-zinc-400">—</span>
        )}
      </td>
      <td className={tdClass}>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            fleet.isActive
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
              : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${fleet.isActive ? "bg-emerald-500" : "bg-zinc-400"}`}
            aria-hidden
          />
          {fleet.isActive ? "Aktif" : "Nonaktif"}
        </span>
      </td>
      <td className={tdClass}>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onEdit(fleet)}
            className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Edit
          </button>
          {confirming ? (
            <>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate()}
                className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {deleteMutation.isPending ? "Menghapus…" : "Konfirmasi"}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                Batal
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded-lg border border-red-300 px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              Hapus
            </button>
          )}
        </div>
      </td>
    </Tr>
  );
}
