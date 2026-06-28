"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { listPublicRoutes } from "@/lib/api/routes";
import type { PublicRoute } from "@/types/routes";
import type { TripType } from "@/types/bookings";
import { nowLocalDatetime } from "@/lib/format";
import { buildTicketSearchQuery } from "@/lib/bookings/search-params";
import { PassengerCounter } from "./passenger-counter";

const fieldCls =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

export function HeroSearchForm() {
  const router = useRouter();
  const routesQuery = useQuery({ queryKey: ["public-routes"], queryFn: listPublicRoutes });
  const routes = useMemo<PublicRoute[]>(() => routesQuery.data ?? [], [routesQuery.data]);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [tripType, setTripType] = useState<TripType>("ONE_WAY");
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [adultCount, setAdultCount] = useState(1);
  const [childCount, setChildCount] = useState(0);
  const [infantCount, setInfantCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [minDate, setMinDate] = useState("");

  useEffect(() => setMinDate(nowLocalDatetime()), []);

  // Origins + destinations reachable from the chosen origin (constrained to real
  // routes so the search never dead-ends).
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

  function onFromChange(value: string) {
    setFrom(value);
    setTo("");
    setError(null);
  }
  function onToChange(value: string) {
    setTo(value);
    setError(null);
  }

  function onSubmit() {
    if (!from || !to) {
      setError("Choose where you're travelling from and to.");
      return;
    }
    if (!pickupDate || new Date(pickupDate).getTime() <= Date.now()) {
      setError("Pick a departure date in the future.");
      return;
    }
    if (tripType === "RETURN") {
      if (!returnDate || new Date(returnDate).getTime() <= Date.now()) {
        setError("Pick a return date in the future.");
        return;
      }
      if (new Date(returnDate).getTime() <= new Date(pickupDate).getTime()) {
        setError("Return date must be after departure.");
        return;
      }
    }
    setError(null);
    // Hand the trip off to the dedicated results page — vehicles & fares live
    // there now, not inline in this form.
    router.push(
      "/search" +
        buildTicketSearchQuery({
          from,
          to,
          tripType,
          depart: pickupDate,
          returnDate: tripType === "RETURN" ? returnDate : "",
          adultCount,
          childCount,
          infantCount,
        }),
    );
  }

  const loadFailed = routesQuery.isError;
  const noRoutes = !routesQuery.isLoading && !loadFailed && routes.length === 0;

  return (
    <div
      id="pesan"
      className="scroll-mt-24 rounded-2xl border border-white/40 bg-white/95 p-5 shadow-2xl ring-1 ring-black/5 backdrop-blur-md dark:border-white/10 dark:bg-zinc-900/90 dark:ring-white/10 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Find your ticket
        </h2>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          Lombok &amp; Gili
        </span>
      </div>

      {/* Trip type — segmented control */}
      <div className="mb-4 inline-flex w-full rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
        {(["ONE_WAY", "RETURN"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTripType(t);
              setError(null);
            }}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              tripType === t
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
            }`}
          >
            {t === "ONE_WAY" ? "One-way" : "Round-trip"}
          </button>
        ))}
      </div>

      {/* From → To */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="from" className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
            From
          </label>
          <select
            id="from"
            value={from}
            onChange={(e) => onFromChange(e.target.value)}
            className={fieldCls}
            disabled={routesQuery.isLoading || loadFailed || noRoutes}
          >
            <option value="">{routesQuery.isLoading ? "Loading routes…" : "Select origin"}</option>
            {origins.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="to" className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
            To
          </label>
          <select
            id="to"
            value={to}
            onChange={(e) => onToChange(e.target.value)}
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
        </div>
      </div>

      {/* Dates */}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pickupDate" className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Departure
          </label>
          <input
            id="pickupDate"
            type="datetime-local"
            value={pickupDate}
            min={minDate}
            onChange={(e) => {
              setPickupDate(e.target.value);
              setError(null);
            }}
            className={fieldCls}
          />
        </div>
        {tripType === "RETURN" && (
          <div>
            <label htmlFor="returnDate" className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Return
            </label>
            <input
              id="returnDate"
              type="datetime-local"
              value={returnDate}
              min={pickupDate || minDate}
              onChange={(e) => {
                setReturnDate(e.target.value);
                setError(null);
              }}
              className={fieldCls}
            />
          </div>
        )}
      </div>

      {/* Passengers */}
      <div className="mt-3 grid gap-2 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Passengers</span>
        <PassengerCounter label="Adult" hint="Full fare" value={adultCount} min={1} onChange={setAdultCount} />
        <PassengerCounter label="Child" hint="Full fare" value={childCount} min={0} onChange={setChildCount} />
        <PassengerCounter label="Infant" hint="Free" value={infantCount} min={0} onChange={setInfantCount} />
      </div>

      {(error || loadFailed || noRoutes) && (
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950 dark:text-red-400">
          {loadFailed
            ? "Failed to load routes. Please reload the page."
            : noRoutes
              ? "No routes available right now."
              : error}
        </p>
      )}

      <button
        type="button"
        onClick={onSubmit}
        disabled={routesQuery.isLoading || noRoutes || loadFailed}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
      >
        Search Tickets
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
          <path d="M4 10h12m0 0-4-4m4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <p className="mt-2 text-center text-[11px] text-zinc-400">
        We&apos;ll show every boat &amp; shuttle on your route — compare, then book.
      </p>
    </div>
  );
}
