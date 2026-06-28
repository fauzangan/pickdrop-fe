"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteRoute } from "@/lib/api/routes";
import { formatRupiah } from "@/lib/format";
import { ApiError } from "@/lib/api/client";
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
import type { ManagedRoute } from "@/types/routes";

export function RoutesTable({
  routes,
  onEdit,
}: {
  routes: ManagedRoute[];
  onEdit: (route: ManagedRoute) => void;
}) {
  return (
    <TableCard minWidth={940}>
      <Thead>
        <Th>Keberangkatan</Th>
        <Th>Tujuan</Th>
        <Th>Kendaraan</Th>
        <Th>Driver</Th>
        <Th>Harga</Th>
        <Th>Status</Th>
        <Th className="text-right">Aksi</Th>
      </Thead>
      <Tbody>
        {routes.map((route, i) => (
          <RouteRow key={route.id} index={i} route={route} onEdit={onEdit} />
        ))}
      </Tbody>
    </TableCard>
  );
}

function RouteRow({
  index,
  route,
  onEdit,
}: {
  index: number;
  route: ManagedRoute;
  onEdit: (route: ManagedRoute) => void;
}) {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => deleteRoute(route.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-routes"] }),
  });

  const error = deleteMutation.error instanceof ApiError ? deleteMutation.error.message : null;

  return (
    <Tr index={index}>
      <td className={tdAccentClass}>
        <div className="flex items-center gap-2.5">
          <span
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-50 ring-1 ring-emerald-200 dark:bg-emerald-950/40 dark:ring-emerald-900"
            aria-hidden
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="font-medium text-zinc-900 dark:text-zinc-100">{route.origin}</span>
        </div>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </td>
      <td className={tdClass}>
        <div className="flex items-center gap-2.5">
          <span
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-rose-50 ring-1 ring-rose-200 dark:bg-rose-950/40 dark:ring-rose-900"
            aria-hidden
          >
            <FlagIcon className="h-3.5 w-3.5 text-rose-500" />
          </span>
          <span className="font-medium text-zinc-900 dark:text-zinc-100">{route.destination}</span>
        </div>
      </td>
      <td className={tdClass}>
        <VehicleCell name={route.vehicleName} type={route.vehicleType} />
      </td>
      <td className={tdClass}>
        {route.driver ? (
          <span className="font-medium text-zinc-700 dark:text-zinc-300">{route.driver.name}</span>
        ) : (
          <span className="text-zinc-400">—</span>
        )}
      </td>
      <td className={`${tdClass} font-semibold tabular-nums`}>{formatRupiah(route.price)}</td>
      <td className={tdClass}>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            route.isActive
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
              : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${route.isActive ? "bg-emerald-500" : "bg-zinc-400"}`}
            aria-hidden
          />
          {route.isActive ? "Aktif" : "Nonaktif"}
        </span>
      </td>
      <td className={tdClass}>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onEdit(route)}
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

function FlagIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  );
}
