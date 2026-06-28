"use client";

import type {
  UseFormRegister,
  FieldErrors,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import type { CreateBookingValues } from "@/lib/validations/customer-booking";
import { routeVehicleLabel } from "@/lib/routes/vehicle-types";
import { formatRupiah } from "@/lib/format";
import type { BookingRoute } from "@/types/bookings";

const fieldCls =
  "mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900";

// Step 1 — Route + departure + trip type + passengers. The customer picks a fixed
// route (origin → destination + transport + price); there are no free-form
// addresses (the route defines the endpoints).
export function StepTripDetails({
  register,
  errors,
  routes,
  routesLoading,
  setValue,
  watch,
}: {
  register: UseFormRegister<CreateBookingValues>;
  errors: FieldErrors<CreateBookingValues>;
  routes: BookingRoute[];
  routesLoading: boolean;
  setValue: UseFormSetValue<CreateBookingValues>;
  watch: UseFormWatch<CreateBookingValues>;
}) {
  const selectedRoute = routes.find((r) => String(r.id) === watch("routeId")) ?? null;
  const tripType = watch("tripType");
  const adultCount = watch("adultCount");
  const childCount = watch("childCount");
  const infantCount = watch("infantCount");

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="routeId" className="block text-sm font-medium">
          Travel route
        </label>
        <select id="routeId" {...register("routeId")} className={fieldCls} disabled={routesLoading}>
          <option value="">{routesLoading ? "Loading routes…" : "Select a travel route"}</option>
          {routes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.origin} → {r.destination} · {r.vehicleName}
            </option>
          ))}
        </select>
        {errors.routeId && <p className="mt-1 text-xs text-red-600">{errors.routeId.message}</p>}

        {selectedRoute && (
          <div className="mt-2 flex flex-wrap items-center gap-2 rounded-md bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <span className="font-medium">{selectedRoute.vehicleName}</span>
            <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium uppercase tracking-wide dark:bg-emerald-900">
              {routeVehicleLabel(selectedRoute.vehicleType)}
            </span>
            <span className="ml-auto font-semibold">
              {formatRupiah(selectedRoute.price)}{" "}
              <span className="font-normal text-emerald-700/70 dark:text-emerald-400/70">
                /passenger
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Trip type — one-way / return */}
      <div>
        <span className="block text-sm font-medium">Trip type</span>
        <div className="mt-1 grid grid-cols-2 gap-2">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-zinc-300 px-3 py-2 text-sm transition-colors hover:border-emerald-500 has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50/60 dark:border-zinc-700 dark:has-[:checked]:bg-emerald-950/30">
            <input type="radio" value="ONE_WAY" {...register("tripType")} className="accent-emerald-600" />
            One-way
          </label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-zinc-300 px-3 py-2 text-sm transition-colors hover:border-emerald-500 has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50/60 dark:border-zinc-700 dark:has-[:checked]:bg-emerald-950/30">
            <input type="radio" value="RETURN" {...register("tripType")} className="accent-emerald-600" />
            Round-trip
          </label>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pickupDate" className="block text-sm font-medium">
            Departure date
          </label>
          <input id="pickupDate" type="datetime-local" {...register("pickupDate")} className={fieldCls} />
          {errors.pickupDate && (
            <p className="mt-1 text-xs text-red-600">{errors.pickupDate.message}</p>
          )}
        </div>

        {tripType === "RETURN" && (
          <div>
            <label htmlFor="returnDate" className="block text-sm font-medium">
              Return date
            </label>
            <input id="returnDate" type="datetime-local" {...register("returnDate")} className={fieldCls} />
            {errors.returnDate && (
              <p className="mt-1 text-xs text-red-600">{errors.returnDate.message}</p>
            )}
          </div>
        )}
      </div>

      {/* Passengers */}
      <div className="space-y-2 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <span className="block text-sm font-medium">Passengers</span>
        <Counter
          label="Adult"
          hint="Full fare"
          value={adultCount}
          min={1}
          onChange={(v) => setValue("adultCount", v, { shouldValidate: true })}
        />
        <Counter
          label="Child"
          hint="Full fare"
          value={childCount}
          min={0}
          onChange={(v) => setValue("childCount", v, { shouldValidate: true })}
        />
        <Counter
          label="Infant"
          hint="Free"
          value={infantCount}
          min={0}
          onChange={(v) => setValue("infantCount", v, { shouldValidate: true })}
        />
        {errors.adultCount && (
          <p className="mt-1 text-xs text-red-600">{errors.adultCount.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium">
          Notes <span className="text-zinc-400">(optional)</span>
        </label>
        <textarea
          id="notes"
          rows={2}
          placeholder="Special requests, seating needs, etc."
          {...register("notes")}
          className={fieldCls}
        />
        {errors.notes && <p className="mt-1 text-xs text-red-600">{errors.notes.message}</p>}
      </div>
    </div>
  );
}

function Counter({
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
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-zinc-400">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className={btnCls} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Decrease ${label}`}>
          −
        </button>
        <span className="w-6 text-center text-sm font-semibold tabular-nums">{value}</span>
        <button type="button" className={btnCls} onClick={() => onChange(value + 1)} aria-label={`Increase ${label}`}>
          +
        </button>
      </div>
    </div>
  );
}
