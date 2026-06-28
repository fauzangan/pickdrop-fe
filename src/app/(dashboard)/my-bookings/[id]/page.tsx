"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getBooking, getBookingTracking } from "@/lib/api/bookings";
import { StatusBadge } from "@/components/admin/status-badge";
import { StatusTimeline } from "@/components/admin/status-timeline";
import { TrackingProgress } from "@/components/customer/tracking-progress";
import { TrackingDriverCard } from "@/components/customer/tracking-driver-card";
import { PaymentPanel } from "@/components/payments/payment-panel";
import { PassengerList } from "@/components/booking/passenger-list";
import { tripTypeLabel, passengerSummary } from "@/lib/bookings/status";
import { formatDateTime } from "@/lib/format";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">{title}</h2>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1 text-sm">
      <span className="text-zinc-500">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

export default function MyBookingTrackingPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const enabled = Number.isFinite(id);

  // Static trip detail (pickup date, vehicle, notes, payment channel) — fetched once.
  const bookingQuery = useQuery({
    queryKey: ["booking", id],
    queryFn: () => getBooking(id),
    enabled,
  });

  // Live tracking snapshot (status, progress, driver, timeline) — polled every 10s
  // until the booking reaches a terminal state.
  const trackingQuery = useQuery({
    queryKey: ["booking-tracking", id],
    queryFn: () => getBookingTracking(id),
    enabled,
    refetchInterval: (query) => {
      const data = query.state.data;
      return data && data.progress.isTerminal ? false : 10_000;
    },
  });

  const backLink = (
    <Link href="/my-bookings" className="text-sm font-medium text-emerald-600 hover:underline">
      ← Back to my bookings
    </Link>
  );

  if (trackingQuery.isLoading) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-zinc-500">Loading trip…</p>
      </div>
    );
  }

  if (trackingQuery.isError || !trackingQuery.data) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-red-600">Booking not found.</p>
      </div>
    );
  }

  const tracking = trackingQuery.data;
  const booking = bookingQuery.data;

  return (
    <div className="space-y-5">
      {backLink}

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-xl font-semibold tracking-tight">{tracking.bookingCode}</h1>
          <p className="mt-1 text-xs text-zinc-400">
            Updated {formatDateTime(tracking.updatedAt)}
          </p>
        </div>
        <StatusBadge code={tracking.currentStatus.code} />
      </header>

      {tracking.progress.isCancelled && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          This trip was cancelled.
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <Card title="Trip progress">
            <TrackingProgress progress={tracking.progress} />
          </Card>

          <Card title="Trip">
            <Row label="From" value={tracking.pickup.address} />
            <Row label="To" value={tracking.dropoff.address} />
            {booking?.route && <Row label="Vehicle" value={booking.route.vehicleName} />}
            {booking && <Row label="Type" value={tripTypeLabel(booking.tripType)} />}
            {booking && <Row label="Departure" value={formatDateTime(booking.pickupDate)} />}
            {booking && booking.tripType === "RETURN" && booking.returnDate && (
              <Row label="Return" value={formatDateTime(booking.returnDate)} />
            )}
            {booking && <Row label="Passengers" value={passengerSummary(booking)} />}
            {booking?.notes && <Row label="Notes" value={booking.notes} />}
          </Card>

          {booking && booking.passengers.length > 0 && (
            <Card title="Passengers">
              <PassengerList passengers={booking.passengers} />
            </Card>
          )}

          <Card title="Payment">
            {booking ? (
              <PaymentPanel booking={booking} />
            ) : (
              <p className="text-sm text-zinc-500">Loading payment…</p>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Driver">
            <TrackingDriverCard driver={tracking.driver} />
          </Card>

          <Card title="Status history">
            <StatusTimeline items={tracking.timeline} />
          </Card>
        </div>
      </div>
    </div>
  );
}
