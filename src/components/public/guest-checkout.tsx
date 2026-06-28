"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { guestBookingSchema, type GuestBookingValues } from "@/lib/validations/guest-booking";
import { createGuestBooking } from "@/lib/api/bookings";
import { listPublicRoutes } from "@/lib/api/routes";
import { listPaymentChannels } from "@/lib/api/payment-channels";
import { readBookingPrefill, clearBookingPrefill, type BookingPrefill } from "@/lib/bookings/prefill";
import { computeFare, billablePassengers, MIN_BILLABLE_PASSENGERS } from "@/lib/bookings/fare";
import { ApiError } from "@/lib/api/client";
import { setTokens } from "@/lib/auth/cookies";
import { useAuthStore } from "@/lib/auth/store";
import { formatRupiah, formatDateTime } from "@/lib/format";
import { routeVehicleLabel } from "@/lib/routes/vehicle-types";
import type { PublicRoute } from "@/types/routes";
import type { PaymentChannel } from "@/types/payments";
import type { Booking } from "@/types/bookings";
import { PassengerFields } from "@/components/booking/passenger-fields";
import { BookingSuccess } from "@/components/booking/booking-success";

// Guest checkout — a logged-out visitor books + pays without an account. Reads the
// trip handed off from the search results (sessionStorage prefill), collects contact
// + passenger details, then reuses BookingSuccess for the pay step.
export function GuestCheckout() {
  const router = useRouter();
  const [prefill, setPrefill] = useState<BookingPrefill | null | "loading">("loading");

  useEffect(() => {
    const p = readBookingPrefill();
    if (!p) {
      router.replace("/search");
      return;
    }
    setPrefill(p);
  }, [router]);

  if (prefill === "loading" || prefill === null) {
    return (
      <div className="mx-auto w-full max-w-2xl px-6 py-16 text-center text-sm text-zinc-500">
        Loading your trip…
      </div>
    );
  }

  return <GuestCheckoutForm prefill={prefill} />;
}

const fieldCls =
  "mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900";

function GuestCheckoutForm({ prefill }: { prefill: BookingPrefill }) {
  const router = useRouter();
  const [created, setCreated] = useState<Booking | null>(null);

  const routesQuery = useQuery({ queryKey: ["public-routes"], queryFn: listPublicRoutes });
  const channelsQuery = useQuery({ queryKey: ["payment-channels"], queryFn: listPaymentChannels });

  const route = useMemo<PublicRoute | null>(
    () => routesQuery.data?.find((r) => String(r.id) === prefill.routeId) ?? null,
    [routesQuery.data, prefill.routeId],
  );

  const total = prefill.adultCount + prefill.childCount + prefill.infantCount;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors, isSubmitted },
  } = useForm<GuestBookingValues>({
    resolver: zodResolver(guestBookingSchema),
    defaultValues: {
      routeId: prefill.routeId,
      pickupDate: prefill.pickupDate,
      tripType: prefill.tripType,
      returnDate: prefill.returnDate,
      adultCount: prefill.adultCount,
      childCount: prefill.childCount,
      infantCount: prefill.infantCount,
      paymentChannelId: "",
      notes: "",
      contact: { fullName: "", email: "", phone: "", gender: "", address: "", nationality: "" },
      // One row per traveller — counts are fixed (chosen during search).
      passengers: Array.from({ length: total }, () => ({ title: "Mr", fullName: "" })),
    },
  });

  // Pre-select the first payment method once channels load.
  const channels = channelsQuery.data;
  useEffect(() => {
    if (channels?.length && !getValues("paymentChannelId")) {
      setValue("paymentChannelId", String(channels[0].id));
    }
  }, [channels, getValues, setValue]);

  const mutation = useMutation({
    mutationFn: createGuestBooking,
    onSuccess: (result) => {
      // The guest is now a (dormant) Customer for this session: set the access token
      // cookie + store user so payment/tracking reuse the logged-in flows. No refresh
      // token — the session ends when the access token expires.
      setTokens(result.accessToken, "");
      useAuthStore.getState().setUser(result.user);
      clearBookingPrefill();
      setCreated(result.booking);
    },
  });

  function onSubmit(values: GuestBookingValues) {
    mutation.mutate({
      routeId: Number(values.routeId),
      pickupDate: new Date(values.pickupDate).toISOString(),
      tripType: values.tripType,
      returnDate:
        values.tripType === "RETURN" && values.returnDate
          ? new Date(values.returnDate).toISOString()
          : undefined,
      adultCount: values.adultCount,
      childCount: values.childCount,
      infantCount: values.infantCount,
      paymentChannelId: Number(values.paymentChannelId),
      notes: values.notes || undefined,
      contact: values.contact,
      passengers: values.passengers,
    });
  }

  if (created) {
    return (
      <div className="mx-auto w-full max-w-xl px-6 py-10">
        <BookingSuccess booking={created} onReset={() => router.push("/")} />
      </div>
    );
  }

  const isReturn = prefill.tripType === "RETURN";
  const fare = route
    ? computeFare(route.price, {
        adultCount: prefill.adultCount,
        childCount: prefill.childCount,
        infantCount: prefill.infantCount,
        tripType: prefill.tripType,
      })
    : 0;
  const minApplied =
    billablePassengers(prefill.adultCount, prefill.childCount) >
    prefill.adultCount + prefill.childCount;

  const error = mutation.error;
  const isConflict = error instanceof ApiError && error.status === 409;
  const errorMessage =
    error instanceof ApiError ? error.message : error ? "Failed to create booking." : null;

  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Complete your booking</h1>
          <p className="mt-1 text-sm text-zinc-500">No account needed — just pay to confirm.</p>
        </div>
        <Link
          href="/login?redirect=/booking"
          className="shrink-0 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          Have an account? Log in
        </Link>
      </div>

      {/* Trip summary */}
      <div className="mt-6 space-y-2 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-sm font-semibold">Trip summary</h2>
        {routesQuery.isLoading ? (
          <p className="text-sm text-zinc-500">Loading trip…</p>
        ) : route ? (
          <>
            <Row label="Route" value={`${route.origin} → ${route.destination}`} />
            <Row
              label="Vehicle"
              value={`${route.vehicleName} (${routeVehicleLabel(route.vehicleType)})`}
            />
            <Row label="Type" value={isReturn ? "Round-trip" : "One-way"} />
            <Row label="Departure" value={formatDateTime(prefill.pickupDate)} />
            {isReturn && prefill.returnDate ? (
              <Row label="Return" value={formatDateTime(prefill.returnDate)} />
            ) : null}
            <Row
              label="Passengers"
              value={`${prefill.adultCount} Adult · ${prefill.childCount} Child · ${prefill.infantCount} Infant`}
            />
            <div className="flex items-center justify-between border-t border-zinc-200 pt-2 dark:border-zinc-800">
              <span className="text-sm font-medium">Total fare</span>
              <span className="text-lg font-semibold text-emerald-700 dark:text-emerald-400">
                {formatRupiah(fare)}
              </span>
            </div>
            {minApplied ? (
              <p className="text-xs text-emerald-700/80 dark:text-emerald-300/70">
                Minimum charge is {MIN_BILLABLE_PASSENGERS} passengers.
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-red-600">
            This trip is no longer available.{" "}
            <Link href="/search" className="font-medium underline">
              Search again
            </Link>
            .
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6" noValidate>
        {/* Contact details */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">Contact details</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Full name" error={errors.contact?.fullName?.message}>
              <input type="text" className={fieldCls} {...register("contact.fullName")} />
            </Field>
            <Field label="Email" error={errors.contact?.email?.message}>
              <input type="email" className={fieldCls} {...register("contact.email")} />
            </Field>
            <Field label="Phone" error={errors.contact?.phone?.message}>
              <input type="tel" className={fieldCls} {...register("contact.phone")} />
            </Field>
            <Field label="Gender" error={errors.contact?.gender?.message}>
              <select className={fieldCls} {...register("contact.gender")}>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </Field>
            <Field label="Nationality" error={errors.contact?.nationality?.message}>
              <input type="text" className={fieldCls} {...register("contact.nationality")} />
            </Field>
            <Field label="Home address" error={errors.contact?.address?.message} full>
              <input type="text" className={fieldCls} {...register("contact.address")} />
            </Field>
          </div>
        </section>

        {/* Passenger details */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">Passenger details</h2>
          <PassengerFields
            control={control}
            register={register}
            errors={errors}
            adultCount={prefill.adultCount}
            childCount={prefill.childCount}
            infantCount={prefill.infantCount}
          />
        </section>

        {/* Payment method */}
        <section>
          <h2 className="text-sm font-semibold">Payment method</h2>
          {channelsQuery.isLoading ? (
            <p className="mt-2 text-sm text-zinc-500">Loading methods…</p>
          ) : (
            <div className="mt-2 space-y-2">
              {(channels ?? []).map((c: PaymentChannel) => (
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
          {isSubmitted && errors.paymentChannelId && (
            <p className="mt-1 text-xs text-red-600">{errors.paymentChannelId.message}</p>
          )}
        </section>

        {errorMessage && (
          <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-400">
            {errorMessage}
            {isConflict && (
              <>
                {" "}
                <Link href="/login?redirect=/booking" className="font-semibold underline">
                  Sign in or register
                </Link>{" "}
                to continue.
              </>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={mutation.isPending || !route}
          className="w-full rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
        >
          {mutation.isPending ? "Processing…" : "Continue to payment"}
        </button>
      </form>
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

function Field({
  label,
  error,
  full,
  children,
}: {
  label: string;
  error?: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="block text-sm font-medium">{label}</span>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </label>
  );
}
