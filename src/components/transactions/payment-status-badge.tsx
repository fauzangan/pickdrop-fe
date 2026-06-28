import { PAYMENT_STATUS_META } from "@/lib/payments/status";
import type { PaymentStatus } from "@/types/payments";

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const meta = PAYMENT_STATUS_META[status];
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${meta?.badge ?? ""}`}
    >
      {meta?.label ?? status}
    </span>
  );
}
