"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getTransaction } from "@/lib/api/payments";
import { PaymentStatusBadge } from "@/components/transactions/payment-status-badge";
import { DownloadInvoiceButton } from "@/components/transactions/download-invoice-button";
import { formatDateTime, formatRupiah } from "@/lib/format";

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

export default function TransactionDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const enabled = Number.isFinite(id);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["transaction", id],
    queryFn: () => getTransaction(id),
    enabled,
  });

  const backLink = (
    <Link href="/transactions" className="text-sm font-medium text-emerald-600 hover:underline">
      ← Back to transaction history
    </Link>
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-zinc-500">Loading transaction…</p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-red-600">Transaction not found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {backLink}

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-xl font-semibold tracking-tight">{data.invoiceNumber}</h1>
          <p className="mt-1 text-xs text-zinc-400">Created {formatDateTime(data.createdAt)}</p>
        </div>
        <PaymentStatusBadge status={data.status} />
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Payment">
          <Row label="Amount" value={formatRupiah(data.amount)} />
          <Row label="Method" value={data.paymentChannel.name} />
          <Row label="Transaction ID" value={data.transactionId ?? "—"} />
          <Row label="Paid at" value={data.paidAt ? formatDateTime(data.paidAt) : "—"} />
          <div className="mt-3">
            <DownloadInvoiceButton
              id={data.id}
              invoiceNumber={data.invoiceNumber}
              label="Download Invoice (PDF)"
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            />
          </div>
        </Card>

        <Card title="Trip">
          <Row label="Booking code" value={data.bookingCode} />
          <div className="mt-3">
            <Link
              href={`/my-bookings/${data.bookingId}`}
              className="text-sm font-medium text-emerald-600 hover:underline"
            >
              View trip details →
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
