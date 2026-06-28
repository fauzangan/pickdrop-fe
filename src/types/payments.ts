// Mirrors the backend payment-channel DTO
// (REPOS/backend/src/modules/payment-channels/payment-channels.service.ts).

import type { PageParams } from "./pagination";

export interface PaymentChannel {
  id: number;
  code: string;
  name: string;
}

// Mirrors the backend payment DTO (REPOS/backend/src/modules/payments/payments.service.ts).
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";

export interface Payment {
  id: number;
  bookingId: number;
  invoiceNumber: string;
  amount: number;
  status: PaymentStatus;
  paymentChannel: PaymentChannel;
  transactionId: string | null;
  paidAt: string | null;
  expiredAt: string | null;
  createdAt: string;
}

export interface InitiatePaymentResult {
  payment: Payment;
  snapToken: string;
  redirectUrl: string;
}

// Transaction history (M21): a payment enriched with its booking code. Mirrors
// the backend `toPaymentListDTO` (REPOS/backend/src/modules/payments/payments.service.ts).
export interface TransactionListItem extends Payment {
  bookingCode: string;
}

export type TransactionDetail = TransactionListItem;

export interface TransactionFilters extends PageParams {
  status?: PaymentStatus;
  dateFrom?: string;
  dateTo?: string;
}
