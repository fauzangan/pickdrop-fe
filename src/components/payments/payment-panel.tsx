"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getBookingPayment, initiatePayment, verifyPayment } from "@/lib/api/payments";
import { openSnap } from "@/lib/payments/snap";
import { ApiError } from "@/lib/api/client";
import { formatRupiah, formatDateTime } from "@/lib/format";
import { paymentStatusLabel } from "@/lib/payments/status";
import type { Booking } from "@/types/bookings";
import type { PaymentStatus } from "@/types/payments";

// Booking statuses at/after payment is settled (the booking has been paid).
const SETTLED_CODES = ["PAID", "ASSIGNED", "ON_PICKUP", "ON_DELIVERY", "COMPLETED"];
// Statuses from which the customer can still pay.
const PAYABLE_CODES = ["PENDING", "WAITING_PAYMENT"];

// Payment section for a customer's own booking: shows the amount, method and
// status, and (while unpaid) a Pay button (Snap popup) + Check status (verify).
export function PaymentPanel({ booking }: { booking: Booking }) {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const paymentQuery = useQuery({
    queryKey: ["booking-payment", booking.id],
    queryFn: () => getBookingPayment(booking.id),
  });
  const payment = paymentQuery.data ?? null;

  const code = booking.status.code;
  const isPaid = SETTLED_CODES.includes(code);
  const isPayable = PAYABLE_CODES.includes(code);
  const isCancelled = code === "CANCELLED";

  const amount = booking.totalFare ?? payment?.amount ?? null;
  const method = booking.paymentChannel?.name ?? payment?.paymentChannel.name ?? "—";

  function refresh() {
    qc.invalidateQueries({ queryKey: ["booking-payment", booking.id] });
    qc.invalidateQueries({ queryKey: ["booking", booking.id] });
    qc.invalidateQueries({ queryKey: ["booking-tracking", booking.id] });
    qc.invalidateQueries({ queryKey: ["my-bookings"] });
  }

  const verifyMutation = useMutation({
    mutationFn: (paymentId: number) => verifyPayment(paymentId),
    onSuccess: (p) => {
      refresh();
      setInfo(
        p.status === "PAID"
          ? "Payment confirmed."
          : `Current payment status: ${p.status}.`,
      );
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : "Failed to check status."),
  });

  const payMutation = useMutation({
    mutationFn: () => initiatePayment(booking.id),
    onSuccess: async (result) => {
      setError(null);
      setInfo(null);
      refresh(); // booking is now WAITING_PAYMENT, a payment row exists
      try {
        await openSnap(result.snapToken, {
          onSuccess: () => verifyMutation.mutate(result.payment.id),
          onPending: () => {
            setInfo("Payment pending. Click “Check status” once you’ve completed payment.");
            refresh();
          },
          onError: () => setError("Payment failed. Please try again."),
          onClose: () => refresh(),
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't open payment.");
      }
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : "Failed to start payment."),
  });

  return (
    <div className="space-y-3">
      <Row label="Total" value={amount !== null ? formatRupiah(amount) : "—"} />
      <Row label="Method" value={method} />
      <Row label="Status" value={<PaymentStatusBadge paid={isPaid} payment={payment} />} />

      {isPaid && payment?.paidAt && (
        <p className="text-xs text-zinc-500">Paid {formatDateTime(payment.paidAt)}</p>
      )}

      {isCancelled && (
        <p className="text-xs text-zinc-500">Trip cancelled — no payment.</p>
      )}

      {isPayable && (
        <div className="space-y-2 pt-1">
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => payMutation.mutate()}
              disabled={payMutation.isPending}
              className="flex-1 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              {payMutation.isPending ? "Processing…" : "Pay now"}
            </button>
            {payment && (
              <button
                type="button"
                onClick={() => verifyMutation.mutate(payment.id)}
                disabled={verifyMutation.isPending}
                className="flex-1 rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                {verifyMutation.isPending ? "Checking…" : "Check status"}
              </button>
            )}
          </div>
          {info && <p className="text-xs text-emerald-700 dark:text-emerald-400">{info}</p>}
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
}

function PaymentStatusBadge({
  paid,
  payment,
}: {
  paid: boolean;
  payment: { status: string } | null;
}) {
  // The booking status is the source of truth for "paid"; otherwise fall back to
  // the payment row's own state (pending / failed / expired) when one exists.
  const label = paid
    ? "Paid"
    : payment
      ? paymentStatusLabel(payment.status as PaymentStatus)
      : "Not paid";
  const tone = paid
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
    : payment?.status === "FAILED" || payment?.status === "EXPIRED"
      ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
      : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400";
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>
      {label}
    </span>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-zinc-500">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
