"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateDriverStatus } from "@/lib/api/drivers";
import { DriverStatusBadge } from "./driver-status-badge";
import { ApiError } from "@/lib/api/client";
import type { DriverDetail, SettableDriverStatus } from "@/types/drivers";

const SETTABLE: { value: SettableDriverStatus; label: string }[] = [
  { value: "AVAILABLE", label: "Tersedia" },
  { value: "OFF_DUTY", label: "Libur" },
];

export function DriverStatusControl({ driver }: { driver: DriverDetail }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (status: SettableDriverStatus) => updateDriverStatus(driver.id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-driver", driver.id] }),
  });

  const onJob = driver.status === "ON_JOB";
  const errorMessage = mutation.error instanceof ApiError ? mutation.error.message : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-sm text-zinc-500">Status saat ini:</span>
        <DriverStatusBadge status={driver.status} />
      </div>

      {onJob ? (
        <p className="rounded-md bg-blue-50 px-3 py-2 text-xs text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
          Driver sedang bertugas — status dikelola otomatis dan tidak bisa diubah manual.
        </p>
      ) : (
        <div className="flex gap-2">
          {SETTABLE.map((s) => {
            const active = driver.status === s.value;
            return (
              <button
                key={s.value}
                type="button"
                disabled={active || mutation.isPending}
                onClick={() => mutation.mutate(s.value)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                  active
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                    : "border-zinc-300 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                }`}
              >
                {s.label}
                {active ? " (aktif)" : ""}
              </button>
            );
          })}
        </div>
      )}
      {errorMessage && <p className="text-xs text-red-600">{errorMessage}</p>}
    </div>
  );
}
