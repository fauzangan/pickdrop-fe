import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

// Shared, beautified table primitives used across every paginated admin list
// (bookings, users, drivers, routes, roles, transactions, templates). They give
// a single source of truth for the "transit console" look: a soft card shell, a
// gradient header, emerald-hover rows with a left accent bar, and a staggered
// "deal-the-cards" reveal (see the `row-in` keyframe in globals.css).

const shell =
  "overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm ring-1 ring-black/[0.02] dark:border-zinc-800 dark:bg-zinc-950 dark:ring-white/[0.02]";

/** Card frame + horizontal scroll wrapping a `<table>`. Children are Thead/Tbody. */
export function TableCard({
  minWidth = 720,
  children,
}: {
  minWidth?: number;
  children: ReactNode;
}) {
  return (
    <div className={shell}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm" style={{ minWidth }}>
          {children}
        </table>
      </div>
    </div>
  );
}

/** Gradient header row. Pass `<Th>` cells as children. */
export function Thead({ children }: { children: ReactNode }) {
  return (
    <thead>
      <tr className="border-b border-zinc-200 bg-gradient-to-b from-zinc-50 to-white text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-500 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950 dark:text-zinc-400">
        {children}
      </tr>
    </thead>
  );
}

export function Th({ className = "", children }: { className?: string; children?: ReactNode }) {
  return <th className={`px-5 py-3.5 ${className}`}>{children}</th>;
}

export function Tbody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">{children}</tbody>;
}

/** Body row: emerald hover + staggered reveal (capped so large pages don't lag). */
export function Tr({
  index = 0,
  className = "",
  children,
}: {
  index?: number;
  className?: string;
  children: ReactNode;
}) {
  const style: CSSProperties = { animationDelay: `${Math.min(index, 8) * 35}ms` };
  return (
    <tr
      style={style}
      className={`group row-in transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 ${className}`}
    >
      {children}
    </tr>
  );
}

/** Base cell padding. */
export const tdClass = "px-5 py-4";

/** First-cell variant: reveals a left emerald accent bar on row hover. */
export const tdAccentClass =
  "px-5 py-4 relative before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-emerald-500 before:opacity-0 before:transition-opacity before:content-[''] group-hover:before:opacity-100";

/** Refined row action link (ghost → emerald fill) with a nudging arrow on hover. */
export function RowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-all hover:border-emerald-500 hover:bg-emerald-500 hover:text-white dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-emerald-500"
    >
      {children}
      <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/** Emerald count pill shown next to a list header. */
export function CountBadge({ count, label }: { count: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
      {count} {label}
    </span>
  );
}

export function TableEmpty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-300 px-4 py-14 text-center dark:border-zinc-700">
      <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">{title}</p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

export function TableError({
  message = "Gagal memuat data. Coba muat ulang.",
}: {
  message?: string;
}) {
  return (
    <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-8 text-center text-sm text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">
      {message}
    </p>
  );
}

const SKELETON_WIDTHS = ["70%", "55%", "80%", "45%", "65%", "50%", "60%", "40%"];

/** Loading placeholder that matches the table frame (shimmer bars per column). */
export function TableSkeleton({
  columns,
  rows = 5,
  minWidth,
}: {
  columns: number;
  rows?: number;
  minWidth?: number;
}) {
  return (
    <TableCard minWidth={minWidth}>
      <Tbody>
        {Array.from({ length: rows }).map((_, r) => (
          <tr key={r} className="animate-pulse">
            {Array.from({ length: columns }).map((__, c) => (
              <td key={c} className={tdClass}>
                <div
                  className="h-4 rounded bg-zinc-100 dark:bg-zinc-800"
                  style={{ width: SKELETON_WIDTHS[c % SKELETON_WIDTHS.length] }}
                />
              </td>
            ))}
          </tr>
        ))}
      </Tbody>
    </TableCard>
  );
}

/** Initials of the first two words — a compact avatar token. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  const letters = parts.map((p) => p[0]?.toUpperCase() ?? "").join("");
  return letters || "?";
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
