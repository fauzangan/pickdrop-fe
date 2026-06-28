"use client";

import { useState } from "react";
import { ALL_PAYMENT_STATUSES, paymentStatusLabel } from "@/lib/payments/status";
import type { PaymentStatus, TransactionFilters as Filters } from "@/types/payments";

const fieldCls =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900";

// Transaction-history filters — status + a created-date range. Mirrors the admin
// booking-filters pattern (date inputs widened to an inclusive local-day range).
export function TransactionFilters({ onApply }: { onApply: (filters: Filters) => void }) {
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  function apply() {
    const filters: Filters = {};
    if (status) filters.status = status as PaymentStatus;
    if (dateFrom) filters.dateFrom = new Date(`${dateFrom}T00:00:00`).toISOString();
    if (dateTo) filters.dateTo = new Date(`${dateTo}T23:59:59.999`).toISOString();
    onApply(filters);
  }

  function reset() {
    setStatus("");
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
      className="grid gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800 sm:grid-cols-2 lg:grid-cols-4"
    >
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        Status
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={fieldCls}>
          <option value="">All statuses</option>
          {ALL_PAYMENT_STATUSES.map((code) => (
            <option key={code} value={code}>
              {paymentStatusLabel(code)}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        From date
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className={fieldCls}
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
        To date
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
          Apply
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
