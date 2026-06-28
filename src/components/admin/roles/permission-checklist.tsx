"use client";

import type { PermissionItem } from "@/types/roles";
import { PERMISSION_META } from "@/lib/roles/permissions";

// Controlled checkbox group for granting permissions to a role. The selected
// codes live in the parent's state (RHF doesn't manage array checkbox groups well).
export function PermissionChecklist({
  permissions,
  selected,
  onToggle,
  disabled = false,
}: {
  permissions: PermissionItem[];
  selected: string[];
  onToggle: (code: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      {permissions.map((p) => {
        const meta = PERMISSION_META[p.code];
        const checked = selected.includes(p.code);
        return (
          <label
            key={p.id}
            className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
              checked
                ? "border-emerald-400 bg-emerald-50/70 shadow-sm dark:border-emerald-700 dark:bg-emerald-950/30"
                : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900/40"
            } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
          >
            <input
              type="checkbox"
              checked={checked}
              disabled={disabled}
              onChange={() => onToggle(p.code)}
              className="mt-0.5 h-4 w-4 accent-emerald-600"
            />
            <span className="min-w-0">
              <span className="block text-sm font-medium">{meta?.label ?? p.code}</span>
              <span className="block text-xs text-zinc-500">
                {meta?.description ?? p.description ?? "—"}
              </span>
              <span className="mt-0.5 block font-mono text-[10px] text-zinc-400">{p.code}</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
