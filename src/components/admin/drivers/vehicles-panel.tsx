"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { removeVehicle } from "@/lib/api/drivers";
import { VehicleFormModal } from "./vehicle-form-modal";
import { ApiError } from "@/lib/api/client";
import type { DriverDetail, Vehicle } from "@/types/drivers";

export function VehiclesPanel({ driver }: { driver: DriverDetail }) {
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [editTarget, setEditTarget] = useState<Vehicle | null>(null);

  const removeMutation = useMutation({
    mutationFn: (vehicleId: number) => removeVehicle(driver.id, vehicleId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-driver", driver.id] }),
  });

  const errorMessage = removeMutation.error instanceof ApiError ? removeMutation.error.message : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-zinc-500">{driver.vehicles.length} kendaraan</span>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700"
        >
          + Tambah kendaraan
        </button>
      </div>

      {errorMessage && <p className="text-xs text-red-600">{errorMessage}</p>}

      {driver.vehicles.length === 0 ? (
        <p className="rounded-md border border-dashed border-zinc-300 px-3 py-4 text-center text-sm text-zinc-500 dark:border-zinc-700">
          Belum ada kendaraan.
        </p>
      ) : (
        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {driver.vehicles.map((v) => (
            <li key={v.id} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="font-medium">
                  {v.plateNumber} <span className="text-xs text-zinc-400">· {v.type}</span>
                </p>
                <p className="text-xs text-zinc-500">
                  {[v.brand, v.model, v.color].filter(Boolean).join(" · ") || "—"}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(v)}
                  className="rounded-md border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={removeMutation.isPending}
                  onClick={() => {
                    if (confirm(`Hapus kendaraan ${v.plateNumber}?`)) removeMutation.mutate(v.id);
                  }}
                  className="rounded-md border border-red-300 px-2.5 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {showAdd && (
        <VehicleFormModal driverId={driver.id} vehicle={null} onClose={() => setShowAdd(false)} />
      )}
      {editTarget && (
        <VehicleFormModal
          driverId={driver.id}
          vehicle={editTarget}
          onClose={() => setEditTarget(null)}
        />
      )}
    </div>
  );
}
