"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateMyJobStatus } from "@/lib/api/driver-jobs";
import { nextAction } from "@/lib/driver/jobs";
import { ApiError } from "@/lib/api/client";
import type { Booking } from "@/types/bookings";

// Indonesian copy for a finished job (the shared status labels are English).
const TERMINAL_MESSAGE: Record<string, string> = {
  COMPLETED: "Perjalanan sudah selesai — tidak ada tindakan lagi.",
  CANCELLED: "Perjalanan dibatalkan — tidak ada tindakan lagi.",
};

// The driver's single forward action for the current job. One primary button
// (derived from the status) plus an optional note. Terminal jobs show nothing to do.
export function JobStatusPanel({ job }: { job: Booking }) {
  const queryClient = useQueryClient();
  const [note, setNote] = useState("");
  const action = nextAction(job.status.code);

  const mutation = useMutation({
    mutationFn: () => {
      if (!action) throw new Error("No action for this status");
      return updateMyJobStatus(job.id, { status: action.to, note: note.trim() || undefined });
    },
    onSuccess: () => {
      setNote("");
      queryClient.invalidateQueries({ queryKey: ["driver-job", job.id] });
      queryClient.invalidateQueries({ queryKey: ["driver-jobs"] });
    },
  });

  if (!action) {
    return (
      <p className="text-sm text-zinc-500">
        {TERMINAL_MESSAGE[job.status.code] ?? "Tidak ada tindakan untuk status ini."}
      </p>
    );
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? "Gagal memperbarui status."
        : null;

  return (
    <div className="space-y-3">
      {errorMessage && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-400">
          {errorMessage}
        </p>
      )}

      <p className="text-xs text-zinc-500">{action.hint}</p>

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={2}
        placeholder="Catatan (opsional)"
        className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900"
      />

      <button
        type="button"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate()}
        className="w-full rounded-md bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
      >
        {mutation.isPending ? "Memproses…" : action.label}
      </button>
    </div>
  );
}
