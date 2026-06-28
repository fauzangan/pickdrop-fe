import { apiFetch, apiFetchBlob } from "./client";
import type {
  InitiatePaymentResult,
  Payment,
  TransactionDetail,
  TransactionFilters,
  TransactionListItem,
} from "@/types/payments";
import type { Paginated } from "@/types/pagination";

// Backend wraps responses in a { data } envelope.
interface ApiData<T> {
  data: T;
}

// Starts a payment for a booking → returns the Snap token + redirect url.
export async function initiatePayment(bookingId: number): Promise<InitiatePaymentResult> {
  const res = await apiFetch<ApiData<InitiatePaymentResult>>("/payments", {
    method: "POST",
    body: JSON.stringify({ bookingId }),
  });
  return res.data;
}

// Re-checks a payment against the gateway and syncs its status (used to confirm
// a payment when the webhook can't reach the server, e.g. local dev).
export async function verifyPayment(paymentId: number): Promise<Payment> {
  const res = await apiFetch<ApiData<Payment>>(`/payments/${paymentId}/verify`, {
    method: "POST",
  });
  return res.data;
}

// The latest payment for one of the caller's bookings (null if none yet).
export async function getBookingPayment(bookingId: number): Promise<Payment | null> {
  const res = await apiFetch<ApiData<Payment | null>>(`/payments/booking/${bookingId}`);
  return res.data;
}

// ─── Transaction history (M21) ──────────────────────────────────

// The caller's own payments (newest first), with optional status/date filters.
export async function listMyTransactions(
  filters: TransactionFilters = {},
): Promise<Paginated<TransactionListItem>> {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("pageSize", String(filters.pageSize));
  const qs = params.toString();
  return apiFetch<Paginated<TransactionListItem>>(`/payments${qs ? `?${qs}` : ""}`);
}

// One of the caller's payments (404 if not theirs).
export async function getTransaction(id: number): Promise<TransactionDetail> {
  const res = await apiFetch<ApiData<TransactionDetail>>(`/payments/${id}`);
  return res.data;
}

// Fetches the invoice PDF (ownership-scoped) and triggers a browser download.
export async function downloadInvoice(id: number, invoiceNumber: string): Promise<void> {
  const blob = await apiFetchBlob(`/payments/${id}/invoice`);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${invoiceNumber}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
