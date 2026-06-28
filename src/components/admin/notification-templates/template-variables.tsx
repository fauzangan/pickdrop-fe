import { AVAILABLE_VARIABLES } from "@/lib/notifications/templates";

// Reference list of the tokens an editor can drop into a template. The backend
// substitutes them at send time; unknown tokens are left intact.
export function TemplateVariables() {
  return (
    <div className="rounded-lg border border-zinc-200 p-3 text-sm dark:border-zinc-800">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
        Variabel tersedia
      </p>
      <ul className="space-y-1.5">
        {AVAILABLE_VARIABLES.map((v) => (
          <li key={v.token} className="flex flex-wrap items-baseline gap-2">
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-emerald-700 dark:bg-zinc-800 dark:text-emerald-400">
              {v.token}
            </code>
            <span className="text-xs text-zinc-500">{v.description}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
