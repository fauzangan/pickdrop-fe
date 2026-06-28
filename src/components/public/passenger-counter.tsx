"use client";

// A single +/− passenger stepper. Shared by the public landing search form and
// the /search refine bar (the authenticated wizard keeps its own copy).
export function PassengerCounter({
  label,
  hint,
  value,
  min,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  onChange: (v: number) => void;
}) {
  const btnCls =
    "grid h-8 w-8 place-items-center rounded-md border border-zinc-300 text-lg leading-none transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800";
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">{label}</p>
        <p className="text-xs text-zinc-400">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className={btnCls}
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <span className="w-6 text-center text-sm font-semibold tabular-nums">{value}</span>
        <button
          type="button"
          className={btnCls}
          onClick={() => onChange(value + 1)}
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}
