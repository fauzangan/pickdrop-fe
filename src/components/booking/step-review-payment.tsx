"use client";

import type { UseFormRegister, FieldErrors, UseFormWatch } from "react-hook-form";
import type { CreateBookingValues } from "@/lib/validations/customer-booking";
import type { PaymentChannel } from "@/types/payments";
import type { BookingRoute } from "@/types/bookings";
import { computeFare, billablePassengers, MIN_BILLABLE_PASSENGERS } from "@/lib/bookings/fare";
import { formatRupiah, formatDateTime } from "@/lib/format";

// Step 2 — Trip recap + price breakdown + payment selection.
export function StepReviewPayment({
  register,
  errors,
  watch,
  submitted,
  routes,
  channels,
  channelsLoading,
}: {
  register: UseFormRegister<CreateBookingValues>;
  errors: FieldErrors<CreateBookingValues>;
  watch: UseFormWatch<CreateBookingValues>;
  submitted: boolean;
  routes: BookingRoute[];
  channels: PaymentChannel[];
  channelsLoading: boolean;
}) {
  const route = routes.find((r) => String(r.id) === watch("routeId")) ?? null;
  const pickupDate = watch("pickupDate");
  const returnDate = watch("returnDate");
  const tripType = watch("tripType");
  const adultCount = watch("adultCount");
  const childCount = watch("childCount");
  const infantCount = watch("infantCount");
  const notes = watch("notes");

  const price = route?.price ?? 0;
  const isReturn = tripType === "RETURN";
  const actualPax = adultCount + childCount;
  // Charged head count: floored to the 2-passenger minimum-charge rule.
  const billable = billablePassengers(adultCount, childCount);
  const minApplied = billable > actualPax;
  const total = computeFare(price, { adultCount, childCount, infantCount, tripType });

  return (
    <div className="space-y-5">
      {/* Trip recap */}
      <div className="space-y-2 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <h3 className="text-sm font-semibold">Trip summary</h3>
        <Row label="Route" value={route ? `${route.origin} → ${route.destination}` : "—"} />
        <Row label="Vehicle" value={route ? route.vehicleName : "—"} />
        <Row label="Type" value={isReturn ? "Round-trip" : "One-way"} />
        <Row label="Departure" value={pickupDate ? formatDateTime(pickupDate) : "—"} />
        {isReturn ? (
          <Row label="Return" value={returnDate ? formatDateTime(returnDate) : "—"} />
        ) : null}
        <Row
          label="Passengers"
          value={`${adultCount} Adult · ${childCount} Child · ${infantCount} Infant`}
        />
        {notes ? <Row label="Notes" value={notes} /> : null}
      </div>

      {/* Price breakdown */}
      <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
        <h3 className="text-sm font-semibold">Fare breakdown</h3>
        <div className="space-y-1 text-sm">
          <BreakRow
            label={`Adult & child (${billable} × ${formatRupiah(price)})`}
            value={formatRupiah(price * billable)}
          />
          {infantCount > 0 ? <BreakRow label={`Infant (${infantCount})`} value="Free" /> : null}
          {isReturn ? <BreakRow label="Round-trip" value="× 2" /> : null}
        </div>
        {minApplied ? (
          <p className="text-xs text-emerald-700/80 dark:text-emerald-300/70">
            Minimum charge is {MIN_BILLABLE_PASSENGERS} passengers — billed for{" "}
            {MIN_BILLABLE_PASSENGERS} even though {actualPax} is travelling.
          </p>
        ) : null}
        <div className="flex items-center justify-between border-t border-emerald-200 pt-2 dark:border-emerald-900">
          <span className="text-sm font-medium">Total</span>
          <span className="text-xl font-semibold text-emerald-700 dark:text-emerald-400">
            {formatRupiah(total)}
          </span>
        </div>
      </div>

      {/* Payment selection */}
      <div>
        <p className="text-sm font-medium">Payment method</p>
        {channelsLoading ? (
          <p className="mt-2 text-sm text-zinc-500">Loading methods…</p>
        ) : channels.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-500">No payment methods available.</p>
        ) : (
          <div className="mt-2 space-y-2">
            {channels.map((c) => (
              <label
                key={c.id}
                className="flex cursor-pointer items-center gap-3 rounded-md border border-zinc-300 px-3 py-2 text-sm transition-colors hover:border-emerald-500 has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50/60 dark:border-zinc-700 dark:has-[:checked]:bg-emerald-950/30"
              >
                <input
                  type="radio"
                  value={c.id}
                  {...register("paymentChannelId")}
                  className="accent-emerald-600"
                />
                {c.name}
              </label>
            ))}
          </div>
        )}
        {submitted && errors.paymentChannelId && (
          <p className="mt-1 text-xs text-red-600">{errors.paymentChannelId.message}</p>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 text-sm">
      <span className="w-24 shrink-0 text-zinc-500">{label}</span>
      <span className="min-w-0 break-words font-medium">{value}</span>
    </div>
  );
}

function BreakRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-zinc-600 dark:text-zinc-400">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
