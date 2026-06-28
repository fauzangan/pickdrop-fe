"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";

const sizeClass = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
} as const;

// Accessible modal shell shared by every admin dialog. Renders a blurred
// backdrop, an animated dialog (pop-in), a gradient header band with an optional
// icon chip + subtitle, and a scrollable body. Closes on Escape or backdrop click.
export function Modal({
  title,
  description,
  icon,
  size = "md",
  onClose,
  children,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  size?: keyof typeof sizeClass;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Lock background scroll while the modal is open.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="overlay-in absolute inset-0 bg-zinc-950/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`dialog-in relative z-10 flex max-h-[88vh] w-full ${sizeClass[size]} flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-2xl ring-1 ring-black/[0.04] dark:border-zinc-800 dark:bg-zinc-950 dark:ring-white/[0.04]`}
      >
        <div className="flex items-start gap-3 border-b border-zinc-200 bg-gradient-to-b from-zinc-50 to-white px-5 py-4 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950">
          {icon && (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
              {icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold tracking-tight">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-zinc-500">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="-mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}
