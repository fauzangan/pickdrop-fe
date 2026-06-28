"use client";

import { useAuthStore } from "@/lib/auth/store";
import { StatsCards } from "@/components/admin/stats-cards";
import { RecentBookings } from "@/components/dashboard/recent-bookings";
import { QuickLinkCard } from "@/components/dashboard/quick-link-card";
import { CarIcon, TicketIcon, ReceiptIcon, RouteIcon } from "@/components/dashboard/icons";

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const canViewStats = user?.permissions?.includes("transaction:manage") ?? false;
  const canManageBookings = user?.permissions?.includes("booking:manage") ?? false;
  const canManageRoutes = user?.permissions?.includes("route:manage") ?? false;
  const canManageDrivers = user?.permissions?.includes("driver:manage") ?? false;
  const canManageUsers = user?.permissions?.includes("user:manage") ?? false;
  const canManageNotifications = user?.permissions?.includes("notification:manage") ?? false;
  const isDriver = user?.role === "Driver";
  const isCustomer = user?.role === "Customer";
  const isOperator =
    canManageBookings || canManageRoutes || canManageDrivers || canManageUsers || canManageNotifications;

  const subtitle = isOperator
    ? "PickDrop operations control center."
    : isDriver
      ? "View your trip assignments and update their status."
      : isCustomer
        ? "Book trips and track your orders here."
        : "Welcome to PickDrop.";

  return (
    <section className="space-y-8">
      {/* Hero welcome banner */}
      <div className="relative overflow-hidden rounded-xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-white p-6 shadow-sm sm:p-8 dark:border-emerald-900/40 dark:from-emerald-950/30 dark:via-zinc-950 dark:to-zinc-950">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-8 -top-10 hidden h-44 w-44 rounded-full bg-emerald-500/10 blur-3xl sm:block"
        />
        <div className="relative">
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            Welcome{user ? `, ${user.name}` : ""} <span className="text-2xl">👋</span>
          </h1>
          <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">{subtitle}</p>
        </div>
      </div>

      {canViewStats && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Statistics
          </h2>
          <StatsCards />
        </div>
      )}

      {isCustomer && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickLinkCard
            href="/booking"
            title="Book a Trip"
            description="Create a new trip booking in a few steps."
            icon={<CarIcon />}
          />
          <QuickLinkCard
            href="/my-bookings"
            title="My Bookings"
            description="View active trips and track your order progress."
            icon={<TicketIcon />}
          />
          <QuickLinkCard
            href="/transactions"
            title="Transaction History"
            description="View payment history and download invoices."
            icon={<ReceiptIcon />}
          />
        </div>
      )}

      {isDriver && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickLinkCard
            href="/driver/jobs"
            title="Tugas Saya"
            description="Lihat perjalanan yang ditugaskan dan perbarui statusnya."
            icon={<RouteIcon />}
          />
        </div>
      )}

      {canManageBookings && <RecentBookings />}
    </section>
  );
}
