"use client";

import { useState } from "react";
import { ALL_STATUSES, statusLabel } from "@/lib/bookings/status";
import type {
  BookingFilters as Filters,
  BookingStatusCode,
  DriverListItem,
} from "@/types/bookings";

const fieldCls =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900";

export function BookingFilters({
  drivers,
  onApply,
}: {
  drivers: DriverListItem[];
  onApply: (filters: Filters) => void;
}) {
  const [status, setStatus] = useState("");
  const [customer, setCustomer] = useState("");
  const [driverId, setDriverId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  function apply() {
    const filters: Filters = {};
    if (status) filters.status = status as BookingStatusCode;
    if (customer.trim()) filters.customer = customer.trim();
    if (driverId) filters.driverId = Number(driverId);
    // <input type="date"> yields YYYY-MM-DD — widen to an inclusive local-day range.
    if (dateFrom) filters.dateFrom = new Date(`${dateFrom}T00:00:00`).toISOString();
    if (dateTo) filters.dateTo = new Date(`${dateTo}T23:59:59.999`).toISOString();
    onApply(filters);
  }

  function reset() {
    setStatus("");
    setCustomer("");
    setDriverId("");
    setDateFrom("");
    setDateTo("");
    onApply({});
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
      className="grid gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800 sm:grid-cols-2 lg:grid-cols-3"
    >
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        Pencarian penumpang / kode
        <input
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          placeholder="Nama, email, telepon, atau kode"
          className={fieldCls}
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        Status
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={fieldCls}>
          <option value="">Semua status</option>
          {ALL_STATUSES.map((code) => (
            <option key={code} value={code}>
              {statusLabel(code)}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        Driver
        <select value={driverId} onChange={(e) => setDriverId(e.target.value)} className={fieldCls}>
          <option value="">Semua driver</option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        Jemput dari
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className={fieldCls}
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        Jemput sampai
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className={fieldCls}
        />
      </label>

      <div className="flex items-end gap-2">
        <button
          type="submit"
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
        >
          Terapkan
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
