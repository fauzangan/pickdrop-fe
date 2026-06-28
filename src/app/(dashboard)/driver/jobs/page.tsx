"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listMyJobs } from "@/lib/api/driver-jobs";
import { JobsList } from "@/components/driver/jobs-table";
import { Pagination } from "@/components/pagination";
import { usePagination } from "@/lib/hooks/use-pagination";

type Tab = "assigned" | "active" | "history";

const TABS: { key: Tab; label: string }[] = [
  { key: "assigned", label: "Ditugaskan" },
  { key: "active", label: "Aktif" },
  { key: "history", label: "Riwayat" },
];

const EMPTY_TEXT: Record<Tab, string> = {
  assigned: "Belum ada tugas baru yang ditugaskan untukmu.",
  active: "Tidak ada perjalanan yang sedang berlangsung.",
  history: "Belum ada perjalanan yang selesai.",
};

export default function DriverJobsPage() {
  const [tab, setTab] = useState<Tab>("assigned");
  const { page, setPage, pageSize, setPageSize } = usePagination();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["driver-jobs", tab, page, pageSize],
    queryFn: () => listMyJobs({ group: tab, page, pageSize }),
    placeholderData: keepPreviousData,
  });

  // Each tab is its own server-side group, so switching tabs starts at page 1.
  const changeTab = (next: Tab) => {
    setTab(next);
    setPage(1);
  };

  const jobs = data?.data ?? [];
  const meta = data?.meta;

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Tugas Saya</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Perjalanan yang ditugaskan untukmu. Buka tugas untuk memperbarui statusnya.
        </p>
      </div>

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

      {isLoading ? (
        <p className="text-sm text-zinc-500">Memuat tugas…</p>
      ) : isError ? (
        <p className="text-sm text-red-600">Gagal memuat tugas.</p>
      ) : (
        <div className="space-y-4">
          <JobsList jobs={jobs} emptyText={EMPTY_TEXT[tab]} />
          {meta && (
            <Pagination meta={meta} onPageChange={setPage} onPageSizeChange={setPageSize} />
          )}
        </div>
      )}
    </section>
  );
}
