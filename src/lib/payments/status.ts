import type { PaymentStatus } from "@/types/payments";

// Single source of truth for payment-status display (label + badge classes),
// shared by the transaction table, detail, and payment panel.
export const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; badge: string }> = {
  PENDING: {
    label: "Awaiting payment",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  },
  PAID: {
    label: "Paid",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  },
  FAILED: {
    label: "Failed",
    badge: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
  },
  EXPIRED: {
    label: "Expired",
    badge: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
  },
  REFUNDED: {
    label: "Refunded",
    badge: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
};

export const ALL_PAYMENT_STATUSES: PaymentStatus[] = [
  "PENDING",
  "PAID",
  "FAILED",
  "EXPIRED",
  "REFUNDED",
];

export function paymentStatusLabel(status: PaymentStatus): string {
  return PAYMENT_STATUS_META[status]?.label ?? status;
}
