"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateVerification } from "@/lib/api/drivers";
import { VerifiedBadge } from "./driver-status-badge";
import { ApiError } from "@/lib/api/client";
import { formatDateTime } from "@/lib/format";
import type { DriverDetail } from "@/types/drivers";

export function VerificationControl({ driver }: { driver: DriverDetail }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (next: boolean) => updateVerification(driver.id, next),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-driver", driver.id] }),
  });

  const errorMessage = mutation.error instanceof ApiError ? mutation.error.message : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <VerifiedBadge verified={driver.isVerified} />
        <button
          type="button"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate(!driver.isVerified)}
          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
            driver.isVerified
              ? "border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-400 dark:hover:bg-amber-950/30"
              : "border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
          }`}
        >
          {driver.isVerified ? "Batalkan verifikasi" : "Verifikasi driver"}
        </button>
      </div>
      <p className="text-xs text-zinc-500">
        {driver.verifiedAt ? `Diverifikasi ${formatDateTime(driver.verifiedAt)}` : "Belum diverifikasi"}
      </p>
      {errorMessage && <p className="text-xs text-red-600">{errorMessage}</p>}
    </div>
  );
}
