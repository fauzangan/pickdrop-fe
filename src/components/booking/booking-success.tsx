"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import type { Booking } from "@/types/bookings";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { initiatePayment } from "@/lib/api/payments";
import { openSnap } from "@/lib/payments/snap";
import { ApiError } from "@/lib/api/client";
import { PassengerList } from "./passenger-list";

// Step 3 — Booking success. Confirmation with the booking code; the primary CTA
// starts payment (Midtrans Snap), then leads to the tracking page.
export function BookingSuccess({
  booking,
  onReset,
}: {
  booking: Booking;
  onReset: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  // Fare is computed and stored on the booking at creation (route price × passengers).
  const fare = booking.totalFare ?? 0;
  const isReturn = booking.tripType === "RETURN";

  const payMutation = useMutation({
    mutationFn: () => initiatePayment(booking.id),
    onSuccess: async (result) => {
      setError(null);
      try {
        await openSnap(result.snapToken, {
          onSuccess: () => router.push(`/my-bookings/${booking.id}`),
          onPending: () => router.push(`/my-bookings/${booking.id}`),
          onError: () => setError("Payment failed. Try again from the order page."),
          onClose: () => router.push(`/my-bookings/${booking.id}`),
        });
      } catch (e) {
        // Snap unavailable — the booking is in WAITING_PAYMENT; pay from tracking.
        setError(e instanceof Error ? e.message : "Couldn't open payment.");
      }
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : "Failed to start payment."),
  });

  return (
    <div className="mx-auto w-full max-w-xl text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>

      <h1 className="mt-4 text-xl font-semibold tracking-tight">Booking created!</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Complete payment so we can confirm your trip. Save the booking code below.
      </p>

      <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/60 px-4 py-3 dark:border-emerald-900 dark:bg-emerald-950/30">
        <p className="text-xs uppercase tracking-wide text-zinc-500">Booking Code</p>
        <p className="mt-1 text-2xl font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
          {booking.bookingCode}
        </p>
      </div>

      <div className="mt-5 space-y-2 rounded-lg border border-zinc-200 p-4 text-left dark:border-zinc-800">
        <Row
          label="Route"
          value={
            booking.route
              ? `${booking.route.origin} → ${booking.route.destination}`
              : `${booking.pickupAddress} → ${booking.dropoffAddress}`
          }
        />
        {booking.route ? <Row label="Vehicle" value={booking.route.vehicleName} /> : null}
        <Row label="Type" value={isReturn ? "Round-trip" : "One-way"} />
        <Row label="Departure" value={formatDateTime(booking.pickupDate)} />
        {isReturn && booking.returnDate ? (
          <Row label="Return" value={formatDateTime(booking.returnDate)} />
        ) : null}
        <Row
          label="Passengers"
          value={`${booking.adultCount} Adult · ${booking.childCount} Child · ${booking.infantCount} Infant`}
        />
        {booking.paymentChannel ? (
          <Row label="Payment" value={booking.paymentChannel.name} />
        ) : null}
        <Row label="Total fare" value={formatRupiah(fare)} />
      </div>

      {booking.passengers.length > 0 && (
        <div className="mt-4 rounded-lg border border-zinc-200 p-4 text-left dark:border-zinc-800">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Passengers
          </p>
          <PassengerList passengers={booking.passengers} />
        </div>
      )}

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-6 space-y-3">
        <button
          type="button"
          onClick={() => payMutation.mutate()}
          disabled={payMutation.isPending}
          className="w-full rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
        >
          {payMutation.isPending ? "Processing…" : "Pay now"}
        </button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onReset}
            className="flex-1 rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Book another trip
          </button>
          <Link
            href={`/my-bookings/${booking.id}`}
            className="flex-1 rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Track trip
          </Link>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 text-sm">
      <span className="w-24 shrink-0 text-zinc-500">{label}</span>
      <span className="min-w-0 break-words font-medium">{value}</span>
    </div>
  );
}
