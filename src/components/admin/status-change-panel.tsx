"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateBookingStatus } from "@/lib/api/bookings";
import { advanceTargets, canCancel, isTerminal, statusLabel } from "@/lib/bookings/status";
import { ApiError } from "@/lib/api/client";
import type { Booking, BookingStatusCode } from "@/types/bookings";

export function StatusChangePanel({ booking }: { booking: Booking }) {
  const queryClient = useQueryClient();
  const [note, setNote] = useState("");
  const code = booking.status.code;

  const mutation = useMutation({
    mutationFn: (status: BookingStatusCode) =>
      updateBookingStatus(booking.id, { status, note: note.trim() || undefined }),
    onSuccess: () => {
      setNote("");
      queryClient.invalidateQueries({ queryKey: ["admin-booking", booking.id] });
      queryClient.invalidateQueries({ queryKey: ["admin-booking-history", booking.id] });
      queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });
    },
  });

  if (isTerminal(code)) {
    return (
      <p className="text-sm text-zinc-500">
        Booking sudah {statusLabel(code).toLowerCase()} — status tidak bisa diubah lagi.
      </p>
    );
  }

  const targets = advanceTargets(code);
  const cancellable = canCancel(code);
  const errorMessage =
    mutation.error instanceof ApiError ? mutation.error.message : mutation.error ? "Gagal mengubah status." : null;

  return (
    <div className="space-y-3">
      {errorMessage && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-400">
          {errorMessage}
        </p>
      )}

      {code === "PAID" && (
        <p className="text-xs text-zinc-500">
          Tetapkan driver di panel «Driver» untuk melanjutkan ke status <em>Assigned</em>.
        </p>
      )}

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={2}
        placeholder="Catatan (opsional)"
        className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900"
      />

      <div className="flex flex-wrap gap-2">
        {targets.map((target) => (
          <button
            key={target}
            type="button"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(target)}
            className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
          >
            Lanjut ke {statusLabel(target)}
          </button>
        ))}
        {cancellable && (
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate("CANCELLED")}
            className="rounded-md border border-red-300 px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60 dark:border-red-900 dark:hover:bg-red-950"
          >
            Batalkan booking
          </button>
        )}
      </div>
    </div>
  );
}
