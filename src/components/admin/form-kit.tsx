"use client";

import type { ReactNode } from "react";

// Shared form primitives for the admin dialogs. Centralizes the input/button/
// banner styling that used to be copy-pasted into every modal, so the whole
// set stays visually consistent (the emerald/zinc "transit console" language).

// ── Field control styling ────────────────────────────────────────────────────
export const fieldClass =
  "mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 shadow-sm outline-none transition-all placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

export const labelClass = "block text-sm font-medium text-zinc-700 dark:text-zinc-300";

export const checkboxClass =
  "h-4 w-4 rounded border-zinc-300 accent-emerald-600 dark:border-zinc-600";

// ── Field: label (+ optional suffix) + control + hint + error ────────────────
export function Field({
  label,
  htmlFor,
  optional = false,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
        {optional && <span className="font-normal text-zinc-400"> (opsional)</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-zinc-400">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

// ── Alert banner ─────────────────────────────────────────────────────────────
const alertVariants = {
  error: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400",
  success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  warning: "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
} as const;

export function Alert({
  variant = "error",
  children,
}: {
  variant?: keyof typeof alertVariants;
  children: ReactNode;
}) {
  return <p className={`rounded-lg px-3 py-2 text-sm ${alertVariants[variant]}`}>{children}</p>;
}

// ── Buttons ──────────────────────────────────────────────────────────────────
export function PrimaryButton({
  children,
  type = "button",
  disabled,
  onClick,
}: {
  children: ReactNode;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-emerald-600/20 transition-colors hover:bg-emerald-700 disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
    >
      {children}
    </button>
  );
}

// ── Footer band ──────────────────────────────────────────────────────────────
// Negative margins bleed the band to the dialog body's edges (the body uses
// px-5 py-4), giving the bordered "footer" look from the design.
export function ModalFooter({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-5 -mb-4 mt-5 flex justify-end gap-2 border-t border-zinc-200 bg-zinc-50/60 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/30">
      {children}
    </div>
  );
}

export function ModalActions({
  onCancel,
  submitLabel,
  pending = false,
  cancelLabel = "Batal",
}: {
  onCancel: () => void;
  submitLabel: string;
  pending?: boolean;
  cancelLabel?: string;
}) {
  return (
    <ModalFooter>
      <SecondaryButton onClick={onCancel}>{cancelLabel}</SecondaryButton>
      <PrimaryButton type="submit" disabled={pending}>
        {pending ? "Menyimpan…" : submitLabel}
      </PrimaryButton>
    </ModalFooter>
  );
}
