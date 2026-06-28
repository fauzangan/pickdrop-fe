"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { listPublicRoutes } from "@/lib/api/routes";
import { routeVehicleLabel } from "@/lib/routes/vehicle-types";
import { formatRupiah } from "@/lib/format";
import { buildTicketSearchQuery } from "@/lib/bookings/search-params";
import { mediaUrl } from "@/lib/config";
import { BusIcon } from "@/components/dashboard/icons";

export function FeaturedRoutes() {
  const router = useRouter();
  // Same query key as the hero form → fetched once, shared from cache.
  const { data, isLoading } = useQuery({ queryKey: ["public-routes"], queryFn: listPublicRoutes });
  const routes = (data ?? []).slice(0, 6);

  if (!isLoading && routes.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20">
      <div className="mb-8 text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-600 dark:text-emerald-400">
          Popular routes
        </span>
        <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Explore Lombok &amp; the Gili Islands
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
          Pick a route and we&apos;ll take you there with trusted boats &amp; shuttles.
          Transparent per-passenger pricing, no hidden fees.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
              />
            ))
          : routes.map((r, i) => (
              <article
                key={r.id}
                className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm ring-1 ring-black/[0.02] transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:ring-white/[0.02]"
              >
                <div className="relative h-40 overflow-hidden">
                  {mediaUrl(r.vehicle.photoUrl) ? (
                    <Image
                      src={mediaUrl(r.vehicle.photoUrl)!}
                      alt={r.vehicleName}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      unoptimized
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-50 to-zinc-100 text-emerald-300 dark:from-emerald-950/30 dark:to-zinc-900 dark:text-emerald-800">
                      <BusIcon className="h-12 w-12" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-zinc-700 backdrop-blur dark:bg-zinc-900/80 dark:text-zinc-200">
                    {routeVehicleLabel(r.vehicleType)}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold tracking-tight">
                    <span className="truncate">{r.origin}</span>
                    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true">
                      <path d="M4 10h12m0 0-4-4m4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="truncate">{r.destination}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{r.vehicleName}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm">
                      <span className="font-bold text-zinc-900 dark:text-zinc-50">{formatRupiah(r.price)}</span>
                      <span className="text-xs text-zinc-500"> /passenger</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        router.push(
                          "/search" +
                            buildTicketSearchQuery({
                              from: r.origin,
                              to: r.destination,
                              tripType: "ONE_WAY",
                              adultCount: 1,
                            }),
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-all hover:border-emerald-500 hover:bg-emerald-500 hover:text-white dark:border-zinc-700 dark:text-zinc-300"
                    >
                      View tickets
                    </button>
                  </div>
                </div>
              </article>
            ))}
      </div>
    </section>
  );
}
