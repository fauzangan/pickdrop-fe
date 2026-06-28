// Production-grade "Kendaraan" cell for the Route Management table.
//
// The unit name (primary, truncating) over a color-coded category chip — each
// transport mode gets its own hue (a sea-vs-land system: cool blues for water
// craft, warm/jewel tones for road vehicles) so the column is scannable at a
// glance instead of every route reading the same uniform blue.

import { routeVehicleLabel } from "@/lib/routes/vehicle-types";
import type { RouteVehicleType } from "@/types/routes";

// The chip pill classes per mode. Full Tailwind strings (no dynamic
// construction) so they survive the JIT scan.
type Tone = { chip: string; dot: string };

const TONES = {
  teal: { chip: "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300", dot: "bg-teal-500" },
  cyan: { chip: "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300", dot: "bg-cyan-500" },
  sky: { chip: "bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300", dot: "bg-sky-500" },
  amber: { chip: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300", dot: "bg-amber-500" },
  violet: { chip: "bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300", dot: "bg-violet-500" },
  indigo: { chip: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300", dot: "bg-indigo-500" },
  fuchsia: { chip: "bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-950/50 dark:text-fuchsia-300", dot: "bg-fuchsia-500" },
} satisfies Record<string, Tone>;

const VEHICLE_TONE: Record<RouteVehicleType, keyof typeof TONES> = {
  BOAT: "teal",
  FAST_BOAT: "cyan",
  FERRY: "sky",
  BUS: "amber",
  SHUTTLE: "violet",
  CAR: "indigo",
  VAN: "fuchsia",
};

export function VehicleCell({ name, type }: { name: string; type: RouteVehicleType }) {
  const t = TONES[VEHICLE_TONE[type] ?? "indigo"];

  return (
    <div className="min-w-0">
      <p
        className="max-w-[220px] truncate font-semibold text-zinc-900 dark:text-zinc-100"
        title={name}
      >
        {name || "—"}
      </p>
      <span
        className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${t.chip}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} aria-hidden />
        {routeVehicleLabel(type)}
      </span>
    </div>
  );
}
