"use client";

import { useState } from "react";
import { ROUTE_VEHICLE_TYPES, routeVehicleLabel } from "@/lib/routes/vehicle-types";
import type { RouteFilters as Filters, RouteVehicleType } from "@/types/routes";

const fieldCls =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900";

export function RouteFilters({ onApply }: { onApply: (filters: Filters) => void }) {
  const [search, setSearch] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [isActive, setIsActive] = useState("");

  function apply() {
    const filters: Filters = {};
    if (search.trim()) filters.search = search.trim();
    if (vehicleType) filters.vehicleType = vehicleType as RouteVehicleType;
    if (isActive) filters.isActive = isActive as "true" | "false";
    onApply(filters);
  }

  function reset() {
    setSearch("");
    setVehicleType("");
    setIsActive("");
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
          placeholder="Asal, tujuan, atau kendaraan"
          className={fieldCls}
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        Kendaraan
        <select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} className={fieldCls}>
          <option value="">Semua kendaraan</option>
          {ROUTE_VEHICLE_TYPES.map((t) => (
            <option key={t} value={t}>
              {routeVehicleLabel(t)}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        Status
        <select value={isActive} onChange={(e) => setIsActive(e.target.value)} className={fieldCls}>
          <option value="">Semua status</option>
          <option value="true">Aktif</option>
          <option value="false">Nonaktif</option>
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
