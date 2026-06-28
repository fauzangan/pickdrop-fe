"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { listPublicRoutes } from "@/lib/api/routes";
import { mediaUrl } from "@/lib/config";
import type { PublicRoute, RouteVehicleType } from "@/types/routes";
import { routeVehicleLabel } from "@/lib/routes/vehicle-types";
import { computeFare } from "@/lib/bookings/fare";
import { saveBookingPrefill } from "@/lib/bookings/prefill";
import { getAccessToken } from "@/lib/auth/cookies";
import {
  buildTicketSearchQuery,
  passengerSummary,
  type TicketSearch,
} from "@/lib/bookings/search-params";
import { formatDateTime, formatRupiah, nowLocalDatetime } from "@/lib/format";
import { PassengerCounter } from "./passenger-counter";

const BOAT_TYPES: RouteVehicleType[] = ["BOAT", "FAST_BOAT", "FERRY"];

const fieldCls =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

export function TicketSearchResults({ initial }: { initial: TicketSearch }) {
  const router = useRouter();
  const routesQuery = useQuery({ queryKey: ["public-routes"], queryFn: listPublicRoutes });
  const routes = useMemo<PublicRoute[]>(() => routesQuery.data ?? [], [routesQuery.data]);
  const [selectError, setSelectError] = useState<string | null>(null);

  const matches = useMemo(
    () =>
      routes
        .filter((r) => r.origin === initial.from && r.destination === initial.to)
        .sort((a, b) => a.price - b.price),
    [routes, initial.from, initial.to],
  );

  const hasQuery = Boolean(initial.from && initial.to);

  // The chosen dates must be future (and ordered) before we can hand off to the
  // booking wizard, which requires a future departure.
  const datesValid = useMemo(() => {
    if (!initial.depart || new Date(initial.depart).getTime() <= Date.now()) return false;
    if (initial.tripType === "RETURN") {
      if (!initial.returnDate) return false;
      if (new Date(initial.returnDate).getTime() <= new Date(initial.depart).getTime()) return false;
    }
    return true;
  }, [initial]);

  function runSearch(s: TicketSearch) {
    setSelectError(null);
    router.push("/search" + buildTicketSearchQuery(s));
  }

  function selectTicket(routeId: number) {
    if (!datesValid) {
      setSelectError(
        initial.tripType === "RETURN"
          ? "Set valid departure and return dates to continue."
          : "Set a valid departure date to continue.",
      );
      document.getElementById("refine")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    // Hand the chosen ticket off via sessionStorage (survives navigation/login bounce).
    saveBookingPrefill({
      routeId: String(routeId),
      pickupDate: initial.depart,
      tripType: initial.tripType,
      returnDate: initial.tripType === "RETURN" ? initial.returnDate : "",
      adultCount: initial.adultCount,
      childCount: initial.childCount,
      infantCount: initial.infantCount,
    });
    // Logged-in → the in-app wizard; logged-out → the public guest checkout (no
    // forced login). Both read the same prefill.
    router.push(getAccessToken() ? "/booking" : "/checkout");
  }

  return (
    <div className="min-h-[60vh] bg-zinc-50 dark:bg-zinc-950">
      {/* Header band */}
      <div className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto w-full max-w-5xl px-6 py-7">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-emerald-600 dark:text-zinc-400"
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M16 10H4m0 0 4 4m-4-4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back to home
          </Link>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            {hasQuery ? (
              <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span>{initial.from}</span>
                <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5 shrink-0 text-emerald-500" aria-hidden="true">
                  <path d="M4 10h12m0 0-4-4m4 4-4 4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{initial.to}</span>
              </span>
            ) : (
              "Search tickets"
            )}
          </h1>
          {hasQuery && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
              <Chip>{initial.tripType === "RETURN" ? "Round-trip" : "One-way"}</Chip>
              {initial.depart && <Chip>{formatDateTime(initial.depart)}</Chip>}
              <Chip>{passengerSummary(initial)}</Chip>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl px-6 py-8">
        {/* Refine bar — keyed on the committed search so it resets after navigation */}
        <RefineBar
          key={buildTicketSearchQuery(initial)}
          initial={initial}
          routes={routes}
          loading={routesQuery.isLoading}
          onSearch={runSearch}
        />

        {selectError && (
          <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
            {selectError}
          </p>
        )}

        <div className="mt-7">
          {routesQuery.isLoading ? (
            <SkeletonList />
          ) : routesQuery.isError ? (
            <EmptyState
              title="Couldn't load tickets"
              body="Something went wrong fetching routes. Please reload the page."
            />
          ) : !hasQuery ? (
            <EmptyState
              title="Where are you headed?"
              body="Choose an origin and destination above to see available tickets."
            />
          ) : matches.length === 0 ? (
            <EmptyState
              title="No tickets on this route"
              body="We don't operate this origin–destination yet. Try a different pairing."
            />
          ) : (
            <>
              <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">{matches.length}</span>{" "}
                {matches.length === 1 ? "ticket" : "tickets"} available
              </p>
              <ul className="space-y-4">
                {matches.map((route, i) => (
                  <li key={route.id}>
                    <TicketCard
                      route={route}
                      search={initial}
                      datesValid={datesValid}
                      index={i}
                      onSelect={() => selectTicket(route.id)}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Ticket card (boarding-pass styling) ───────────────────────────────────── */

function TicketCard({
  route,
  search,
  datesValid,
  index,
  onSelect,
}: {
  route: PublicRoute;
  search: TicketSearch;
  datesValid: boolean;
  index: number;
  onSelect: () => void;
}) {
  const total = computeFare(route.price, {
    adultCount: search.adultCount,
    childCount: search.childCount,
    infantCount: search.infantCount,
    tripType: search.tripType,
  });

  return (
    <article
      className="row-in group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Decorative ticket-tear notches at the perforation (desktop) */}
      <span className="absolute -top-2 right-[13.5rem] hidden h-4 w-4 rounded-full bg-zinc-50 dark:bg-zinc-950 sm:block" aria-hidden="true" />
      <span className="absolute -bottom-2 right-[13.5rem] hidden h-4 w-4 rounded-full bg-zinc-50 dark:bg-zinc-950 sm:block" aria-hidden="true" />

      <div className="flex flex-col sm:flex-row">
        {/* Main */}
        <div className="flex-1 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            {mediaUrl(route.vehicle.photoUrl) ? (
              <Image
                src={mediaUrl(route.vehicle.photoUrl)!}
                alt={route.vehicleName}
                width={48}
                height={36}
                className="h-9 w-12 shrink-0 rounded-md object-cover ring-1 ring-zinc-200 dark:ring-zinc-700"
                unoptimized
              />
            ) : (
              <span className="grid h-6 w-6 place-items-center rounded-md bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                <VehicleIcon type={route.vehicleType} />
              </span>
            )}
            <span className="text-sm font-semibold tracking-tight">{route.vehicleName}</span>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {routeVehicleLabel(route.vehicleType)}
            </span>
          </div>

          {/* Route line: origin ⸺ icon ⸺ destination */}
          <div className="mt-4 flex items-center gap-3 sm:gap-4">
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">From</p>
              <p className="truncate text-base font-semibold tracking-tight">{route.origin}</p>
            </div>
            <div className="relative flex-1">
              <div className="border-t border-dashed border-zinc-300 dark:border-zinc-600" />
              <span className="absolute left-1/2 top-1/2 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-emerald-500 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-700">
                <VehicleIcon type={route.vehicleType} />
              </span>
            </div>
            <div className="min-w-0 text-right">
              <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">To</p>
              <p className="truncate text-base font-semibold tracking-tight">{route.destination}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                <rect x="3" y="4.5" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
                <path d="M3 8h14M7 3v3m6-3v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              {search.depart ? formatDateTime(search.depart) : "Pick a date"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                <circle cx="10" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.6" />
                <path d="M4 16c0-2.8 2.7-5 6-5s6 2.2 6 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              {passengerSummary(search)}
            </span>
          </div>
        </div>

        {/* Stub */}
        <div className="relative flex shrink-0 flex-col justify-between gap-3 border-t border-dashed border-zinc-300 bg-emerald-50/50 p-5 dark:border-zinc-700 dark:bg-emerald-950/20 sm:w-56 sm:border-l sm:border-t-0">
          <div>
            <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/70">From</p>
            <p className="text-lg font-bold leading-tight text-zinc-900 dark:text-zinc-50">
              {formatRupiah(route.price)}
              <span className="text-xs font-normal text-zinc-500"> /pax</span>
            </p>
            {datesValid && (
              <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                Total{" "}
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                  {formatRupiah(total)}
                </span>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onSelect}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
          >
            Select ticket
            <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
              <path d="M4 10h12m0 0-4-4m4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}

/* ── Refine bar ────────────────────────────────────────────────────────────── */

function RefineBar({
  initial,
  routes,
  loading,
  onSearch,
}: {
  initial: TicketSearch;
  routes: PublicRoute[];
  loading: boolean;
  onSearch: (s: TicketSearch) => void;
}) {
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);
  const [tripType, setTripType] = useState(initial.tripType);
  const [depart, setDepart] = useState(initial.depart);
  const [returnDate, setReturnDate] = useState(initial.returnDate);
  const [adultCount, setAdultCount] = useState(initial.adultCount);
  const [childCount, setChildCount] = useState(initial.childCount);
  const [infantCount, setInfantCount] = useState(initial.infantCount);
  const [minDate, setMinDate] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setMinDate(nowLocalDatetime()), []);

  const origins = useMemo(
    () => Array.from(new Set(routes.map((r) => r.origin))).sort((a, b) => a.localeCompare(b)),
    [routes],
  );
  const destinations = useMemo(
    () =>
      Array.from(new Set(routes.filter((r) => r.origin === from).map((r) => r.destination))).sort(
        (a, b) => a.localeCompare(b),
      ),
    [routes, from],
  );

  function submit() {
    if (!from || !to) {
      setError("Choose where you're travelling from and to.");
      return;
    }
    setError(null);
    onSearch({
      from,
      to,
      tripType,
      depart,
      returnDate: tripType === "RETURN" ? returnDate : "",
      adultCount,
      childCount,
      infantCount,
    });
  }

  return (
    <div
      id="refine"
      className="scroll-mt-20 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="mb-4 inline-flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
        {(["ONE_WAY", "RETURN"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTripType(t);
              setError(null);
            }}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              tripType === t
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
            }`}
          >
            {t === "ONE_WAY" ? "One-way" : "Round-trip"}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="From">
          <select
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setTo("");
              setError(null);
            }}
            className={fieldCls}
            disabled={loading}
          >
            <option value="">{loading ? "Loading…" : "Select origin"}</option>
            {origins.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </Field>
        <Field label="To">
          <select
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setError(null);
            }}
            className={fieldCls}
            disabled={!from}
          >
            <option value="">{from ? "Select destination" : "Select origin first"}</option>
            {destinations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Departure">
          <input
            type="datetime-local"
            value={depart}
            min={minDate}
            onChange={(e) => {
              setDepart(e.target.value);
              setError(null);
            }}
            className={fieldCls}
          />
        </Field>
        {tripType === "RETURN" && (
          <Field label="Return">
            <input
              type="datetime-local"
              value={returnDate}
              min={depart || minDate}
              onChange={(e) => {
                setReturnDate(e.target.value);
                setError(null);
              }}
              className={fieldCls}
            />
          </Field>
        )}
      </div>

      <div className="mt-3 grid gap-2 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800 sm:grid-cols-3 sm:gap-x-6">
        <PassengerCounter label="Adult" hint="Full fare" value={adultCount} min={1} onChange={setAdultCount} />
        <PassengerCounter label="Child" hint="Full fare" value={childCount} min={0} onChange={setChildCount} />
        <PassengerCounter label="Infant" hint="Free" value={infantCount} min={0} onChange={setInfantCount} />
      </div>

      {error && (
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950 dark:text-red-400">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
      >
        Update results
      </button>
    </div>
  );
}

/* ── Small building blocks ─────────────────────────────────────────────────── */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
      {children}
    </label>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
      {children}
    </span>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-zinc-100 text-zinc-400 dark:bg-zinc-800">
        <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
          <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
      <h3 className="mt-4 text-base font-semibold tracking-tight">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">{body}</p>
    </div>
  );
}

function SkeletonList() {
  return (
    <ul className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <li
          key={i}
          className="h-36 animate-pulse rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        />
      ))}
    </ul>
  );
}

function VehicleIcon({ type }: { type: RouteVehicleType }) {
  if (BOAT_TYPES.includes(type)) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
        {/* hull */}
        <path d="M3 12.5h14l-1.5 3a2 2 0 0 1-1.8 1.1H6.3a2 2 0 0 1-1.8-1.1L3 12.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        {/* mast + filled sail */}
        <path d="M10 3.2v8.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M11 4.2 15 11h-4z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
      <rect x="3.5" y="4" width="13" height="9" rx="1.6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3.5 9h13M6.5 16v-3m7 3v-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="7" cy="13" r="0.6" fill="currentColor" />
      <circle cx="13" cy="13" r="0.6" fill="currentColor" />
    </svg>
  );
}
