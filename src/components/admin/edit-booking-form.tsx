"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { editBookingSchema, type EditBookingValues } from "@/lib/validations/bookings";
import { updateBookingFields, type UpdateBookingPayload } from "@/lib/api/bookings";
import { isTerminal } from "@/lib/bookings/status";
import { ApiError } from "@/lib/api/client";
import type { Booking } from "@/types/bookings";

// ISO (UTC) → value for <input type="datetime-local"> in the viewer's local time.
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const fieldCls =
  "mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900";

export function EditBookingForm({ booking }: { booking: Booking }) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, dirtyFields, isDirty },
  } = useForm<EditBookingValues>({
    resolver: zodResolver(editBookingSchema),
    defaultValues: {
      pickupDate: toLocalInput(booking.pickupDate),
      tripType: booking.tripType,
      returnDate: booking.returnDate ? toLocalInput(booking.returnDate) : "",
      adultCount: booking.adultCount,
      childCount: booking.childCount,
      infantCount: booking.infantCount,
      notes: booking.notes ?? "",
    },
  });

  const mutation = useMutation({
    mutationFn: (payload: UpdateBookingPayload) => updateBookingFields(booking.id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-booking", booking.id] });
      queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });
    },
  });

  if (isTerminal(booking.status.code)) {
    return (
      <p className="text-sm text-zinc-500">Booking sudah final — detail tidak bisa diedit.</p>
    );
  }

  function onSubmit(values: EditBookingValues) {
    // Only send what changed — keeps the backend's future-date rule from
    // re-validating an untouched pickupDate.
    const payload: UpdateBookingPayload = {};
    if (dirtyFields.pickupDate) payload.pickupDate = new Date(values.pickupDate).toISOString();
    if (dirtyFields.tripType) payload.tripType = values.tripType;
    if (dirtyFields.returnDate) {
      payload.returnDate = values.returnDate ? new Date(values.returnDate).toISOString() : null;
    }
    if (dirtyFields.adultCount) payload.adultCount = values.adultCount;
    if (dirtyFields.childCount) payload.childCount = values.childCount;
    if (dirtyFields.infantCount) payload.infantCount = values.infantCount;
    if (dirtyFields.notes) payload.notes = values.notes ?? "";
    if (Object.keys(payload).length === 0) return;
    mutation.mutate(payload);
  }

  const errorMessage =
    mutation.error instanceof ApiError ? mutation.error.message : mutation.error ? "Gagal menyimpan." : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
      {errorMessage && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-400">
          {errorMessage}
        </p>
      )}
      {mutation.isSuccess && (
        <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
          Perubahan tersimpan.
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="tripType" className="block text-sm font-medium">
            Jenis perjalanan
          </label>
          <select id="tripType" {...register("tripType")} className={fieldCls}>
            <option value="ONE_WAY">Sekali jalan</option>
            <option value="RETURN">Pulang-pergi</option>
          </select>
        </div>

        <div>
          <label htmlFor="pickupDate" className="block text-sm font-medium">
            Tanggal keberangkatan
          </label>
          <input id="pickupDate" type="datetime-local" {...register("pickupDate")} className={fieldCls} />
          {errors.pickupDate && (
            <p className="mt-1 text-xs text-red-600">{errors.pickupDate.message}</p>
          )}
        </div>
      </div>

      {watch("tripType") === "RETURN" && (
        <div>
          <label htmlFor="returnDate" className="block text-sm font-medium">
            Tanggal kepulangan
          </label>
          <input id="returnDate" type="datetime-local" {...register("returnDate")} className={fieldCls} />
          {errors.returnDate && (
            <p className="mt-1 text-xs text-red-600">{errors.returnDate.message}</p>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="adultCount" className="block text-sm font-medium">
            Dewasa
          </label>
          <input
            id="adultCount"
            type="number"
            min={1}
            {...register("adultCount", { valueAsNumber: true })}
            className={fieldCls}
          />
          {errors.adultCount && (
            <p className="mt-1 text-xs text-red-600">{errors.adultCount.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="childCount" className="block text-sm font-medium">
            Anak
          </label>
          <input
            id="childCount"
            type="number"
            min={0}
            {...register("childCount", { valueAsNumber: true })}
            className={fieldCls}
          />
        </div>
        <div>
          <label htmlFor="infantCount" className="block text-sm font-medium">
            Bayi
          </label>
          <input
            id="infantCount"
            type="number"
            min={0}
            {...register("infantCount", { valueAsNumber: true })}
            className={fieldCls}
          />
        </div>
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium">
          Catatan
        </label>
        <textarea id="notes" rows={2} {...register("notes")} className={fieldCls} />
        {errors.notes && <p className="mt-1 text-xs text-red-600">{errors.notes.message}</p>}
      </div>

      <button
        type="submit"
        disabled={!isDirty || mutation.isPending}
        className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
      >
        {mutation.isPending ? "Menyimpan…" : "Simpan perubahan"}
      </button>
    </form>
  );
}
