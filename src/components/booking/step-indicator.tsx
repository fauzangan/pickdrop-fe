// Compact numbered step indicator for the booking wizard.
export function StepIndicator({ step, labels }: { step: number; labels: string[] }) {
  return (
    <ol className="flex items-center gap-3">
      {labels.map((label, i) => {
        const n = i + 1;
        const active = n === step;
        const done = n < step;
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                done || active
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-200 text-zinc-500 dark:bg-zinc-800"
              }`}
            >
              {done ? "✓" : n}
            </span>
            <span
              className={`text-sm font-medium ${
                active ? "text-emerald-700 dark:text-emerald-400" : "text-zinc-500"
              }`}
            >
              {label}
            </span>
            {n < labels.length && <span className="ml-1 h-px w-6 bg-zinc-300 dark:bg-zinc-700" />}
          </li>
        );
      })}
    </ol>
  );
}
