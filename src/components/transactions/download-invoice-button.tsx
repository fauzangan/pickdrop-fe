"use client";

import { useState } from "react";
import { downloadInvoice } from "@/lib/api/payments";

// Fetches the invoice PDF (auth + ownership enforced server-side) and triggers a
// browser download. Manages its own pending/error state so it can sit in a table
// row or a detail panel.
export function DownloadInvoiceButton({
  id,
  invoiceNumber,
  className,
  label = "Invoice",
}: {
  id: number;
  invoiceNumber: string;
  className?: string;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function handle() {
    setBusy(true);
    setError(false);
    try {
      await downloadInvoice(id, invoiceNumber);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handle}
      disabled={busy}
      className={
        className ??
        "rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
      }
    >
      {busy ? "Downloading…" : error ? "Retry" : label}
    </button>
  );
}
