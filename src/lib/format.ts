// Shared display formatters (Indonesian locale).

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatRupiah(value: number | null): string {
  if (value === null) return "—";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

// Local "now" as a datetime-local input value (YYYY-MM-DDTHH:mm) — used as the
// `min` for departure/return pickers. Compute this after mount (never during SSR)
// to avoid a server/client hydration mismatch.
export function nowLocalDatetime(): string {
  const d = new Date();
  d.setSeconds(0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
