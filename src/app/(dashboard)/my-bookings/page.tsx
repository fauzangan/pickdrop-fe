"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listMyBookings } from "@/lib/api/bookings";
import { BookingsList } from "@/components/customer/bookings-list";
import { Pagination } from "@/components/pagination";
import { usePagination } from "@/lib/hooks/use-pagination";

type Tab = "active" | "history";

const TABS: { key: Tab; label: string }[] = [
  { key: "active", label: "Active" },
  { key: "history", label: "History" },
];

const EMPTY_TEXT: Record<Tab, string> = {
  active: "No active trips yet. Book a new trip to get started.",
  history: "No completed or cancelled trips yet.",
};

export default function MyBookingsPage() {
  const [tab, setTab] = useState<Tab>("active");
  const { page, setPage, pageSize, setPageSize } = usePagination();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-bookings", tab, page, pageSize],
    queryFn: () => listMyBookings({ scope: tab, page, pageSize }),
    placeholderData: keepPreviousData,
  });

  // Each tab is its own server-side scope, so switching tabs starts at page 1.
  const changeTab = (next: Tab) => {
    setTab(next);
    setPage(1);
  };

  const bookings = data?.data ?? [];
  const meta = data?.meta;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Bookings</h1>
          <p className="mt-1 text-sm text-zinc-500">
            View your active trips and booking history. Open a booking to track its progress.
          </p>
        </div>
        <Link
          href="/booking"
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
        >
          Book a Trip
        </Link>
      </div>

      <div>
        <div className="flex gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900/50">
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => changeTab(t.key)}
                className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white text-emerald-700 shadow-sm dark:bg-zinc-800 dark:text-emerald-400"
                    : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                }`}
              >
                {t.label}
                {active && meta ? (
                  <span className="ml-1.5 text-xs text-zinc-400">{meta.total}</span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="mt-4 space-y-4">
          {isLoading ? (
            <p className="text-sm text-zinc-500">Loading bookings…</p>
          ) : isError ? (
            <p className="text-sm text-red-600">Failed to load bookings.</p>
          ) : (
            <>
              <BookingsList bookings={bookings} emptyText={EMPTY_TEXT[tab]} />
              {meta && (
                <Pagination meta={meta} onPageChange={setPage} onPageSizeChange={setPageSize} />
              )}
            </>
          )}
        </div>
      </div>

      {/* Payment history now lives on its own page (M21). */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">
          Payment History
        </h2>
        <Link
          href="/transactions"
          className="mt-2 flex items-center justify-between gap-4 rounded-lg border border-zinc-200 px-4 py-4 text-sm transition-colors hover:border-emerald-500 hover:bg-emerald-50/40 dark:border-zinc-800 dark:hover:bg-emerald-950/20"
        >
          <span className="text-zinc-600 dark:text-zinc-300">
            View your payment transaction history and download invoices.
          </span>
          <span className="font-medium text-emerald-600">Open →</span>
        </Link>
      </div>
    </section>
  );
}
