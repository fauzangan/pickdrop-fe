"use client";

import type { PageMeta } from "@/types/pagination";
import { PAGE_SIZE_OPTIONS } from "@/lib/hooks/use-pagination";

interface PaginationProps {
  meta: PageMeta;
  onPageChange: (page: number) => void;
  // When provided, renders a rows-per-page selector. Optional so the component
  // still works for fixed-size lists.
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

// Compact page list with ellipses, e.g. 1 … 4 5 [6] 7 8 … 20.
function pageItems(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items: (number | "…")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push("…");
  for (let p = start; p <= end; p++) items.push(p);
  if (end < total - 1) items.push("…");
  items.push(total);
  return items;
}

const navBtn =
  "inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:text-zinc-300 dark:hover:bg-zinc-800 dark:disabled:hover:bg-transparent";
const pageBtn =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-sm font-medium transition-colors";
const idlePage =
  "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800";
const activePage =
  "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30 dark:shadow-emerald-500/20";

export function Pagination({
  meta,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
}: PaginationProps) {
  const { page, pageSize, total, totalPages } = meta;
  // Always render (even for a single page) so the section stays consistent across
  // menus. Prev/Next disable themselves at the bounds, so a 1-page list is inert.
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200/70 bg-zinc-50/60 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="flex flex-wrap items-center gap-4">
        <p className="text-xs text-zinc-500">
          Showing{" "}
          <span className="font-semibold text-zinc-700 dark:text-zinc-200">
            {from}–{to}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-zinc-700 dark:text-zinc-200">{total}</span>
        </p>
        {onPageSizeChange && (
          <label className="flex items-center gap-1.5 text-xs text-zinc-500">
            Show
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            / page
          </label>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={navBtn}
        >
          <ChevronIcon className="h-4 w-4" dir="left" />
          <span className="hidden sm:inline">Previous</span>
        </button>
        {pageItems(page, totalPages).map((item, idx) =>
          item === "…" ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-sm text-zinc-400 select-none"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === page ? "page" : undefined}
              className={`${pageBtn} ${item === page ? activePage : idlePage}`}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className={navBtn}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronIcon className="h-4 w-4" dir="right" />
        </button>
      </div>
    </nav>
  );
}

function ChevronIcon({ className, dir }: { className?: string; dir: "left" | "right" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {dir === "left" ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 6l6 6-6 6" />}
    </svg>
  );
}
