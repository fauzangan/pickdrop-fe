import Link from "next/link";
import type { ReactNode } from "react";

// Reusable navigation card for the dashboard's "Quick access" grid — replaces
// the repeated <Link> blocks the page used to inline once per module.
export function QuickLinkCard({
  href,
  title,
  description,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-3 rounded-lg border border-zinc-200 p-4 transition-colors hover:border-emerald-500 hover:bg-emerald-50/40 dark:border-zinc-800 dark:hover:bg-emerald-950/20"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 transition-colors group-hover:bg-emerald-100 group-hover:text-emerald-600 dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:bg-emerald-950/40 dark:group-hover:text-emerald-400">
        {icon}
      </span>
      <div>
        <p className="text-sm font-semibold group-hover:text-emerald-600">{title} →</p>
        <p className="mt-1 text-xs text-zinc-500">{description}</p>
      </div>
    </Link>
  );
}
