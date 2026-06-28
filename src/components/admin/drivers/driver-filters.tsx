"use client";

import { useState } from "react";
import { DRIVER_STATUSES, driverStatusLabel } from "@/lib/drivers/status";
import type { DriverFilters as Filters } from "@/types/drivers";
import type { DriverStatus } from "@/types/bookings";

const fieldCls =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900";

export function DriverFilters({ onApply }: { onApply: (filters: Filters) => void }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [verified, setVerified] = useState("");

  function apply() {
    const filters: Filters = {};
    if (search.trim()) filters.search = search.trim();
    if (status) filters.status = status as DriverStatus;
    if (verified) filters.verified = verified as "true" | "false";
    onApply(filters);
  }

  function reset() {
    setSearch("");
    setStatus("");
    setVerified("");
    onApply({});
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
      className="grid gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800 sm:grid-cols-2 lg:grid-cols-4"
    >
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        Pencarian
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Nama, email, atau no. SIM"
          className={fieldCls}
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        Status
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={fieldCls}>
          <option value="">Semua status</option>
          {DRIVER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {driverStatusLabel(s)}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        Verifikasi
        <select value={verified} onChange={(e) => setVerified(e.target.value)} className={fieldCls}>
          <option value="">Semua</option>
          <option value="true">Terverifikasi</option>
          <option value="false">Belum verifikasi</option>
        </select>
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
