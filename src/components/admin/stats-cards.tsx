"use client";

import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "@/lib/api/stats";
import { formatRupiah } from "@/lib/format";
import {
  LayersIcon,
  ActivityIcon,
  WalletIcon,
  TrophyIcon,
  AlertIcon,
} from "@/components/dashboard/icons";

// Accent palette per metric — the icon chip's background + foreground.
const ACCENTS = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
  emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
  violet: "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400",
  red: "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400",
} as const;

type Accent = keyof typeof ACCENTS;

function StatCard({
  label,
  value,
  hint,
  icon,
  accent,
  className = "",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: ReactNode;
  accent: Accent;
  className?: string; // bento column spans (e.g. lg:col-span-2)
}) {
  return (
    <div
      className={`rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{label}</h4>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${ACCENTS[accent]}`}>
          {icon}
        </span>
      </div>
      <p
        className="mt-4 truncate text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
        title={value}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-sm text-zinc-500">{hint}</p> : null}
    </div>
  );
}

export function StatsCards() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
  });

  if (isLoading) {
    // Mirror the bento spans so the skeleton matches the loaded layout.
    const spans = ["", "", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2"];
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {spans.map((span, i) => (
          <div
            key={i}
            className={`h-[120px] animate-pulse rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 ${span}`}
          />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return <p className="text-sm text-red-600">Gagal memuat statistik. Coba muat ulang.</p>;
  }

  const top = data.topDriver;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Total Booking"
        value={String(data.totalBookings)}
        hint="Seluruh pesanan"
        icon={<LayersIcon />}
        accent="blue"
      />
      <StatCard
        label="Booking Aktif"
        value={String(data.activeBookings)}
        hint="Pesanan yang masih berjalan"
        icon={<ActivityIcon />}
        accent="amber"
      />
      <StatCard
        label="Pendapatan"
        value={formatRupiah(data.revenue)}
        hint="Dari perjalanan selesai"
        icon={<WalletIcon />}
        accent="emerald"
        className="lg:col-span-2"
      />
      <StatCard
        label="Top Driver"
        value={top ? top.name : "—"}
        hint={top ? `${top.completedTrips} perjalanan selesai` : "Belum ada perjalanan selesai"}
        icon={<TrophyIcon />}
        accent="violet"
        className="lg:col-span-2"
      />
      <StatCard
        label="Transaksi Gagal"
        value={String(data.failedTransactions)}
        hint="Pembayaran gagal"
        icon={<AlertIcon />}
        accent="red"
        className="lg:col-span-2"
      />
    </div>
  );
}
