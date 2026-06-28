"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  createBookingSchema,
  type CreateBookingValues,
} from "@/lib/validations/customer-booking";
import { createBooking, type CreateBookingPayload } from "@/lib/api/bookings";
import { listPaymentChannels } from "@/lib/api/payment-channels";
import { listAvailableRoutes } from "@/lib/api/routes";
import { readBookingPrefill, clearBookingPrefill } from "@/lib/bookings/prefill";
import { ApiError } from "@/lib/api/client";
import type { Booking } from "@/types/bookings";
import { StepIndicator } from "./step-indicator";
import { StepTripDetails } from "./step-trip-details";
import { StepPassengers } from "./step-passengers";
import { StepReviewPayment } from "./step-review-payment";
import { BookingSuccess } from "./booking-success";

const STEP_LABELS = ["Trip details", "Passengers", "Review & pay"];

// Fields validated before advancing from step 1 (trip) to step 2 (passengers).
const STEP_1_FIELDS = [
  "routeId",
  "pickupDate",
  "tripType",
  "returnDate",
  "adultCount",
  "childCount",
  "infantCount",
] as const;

// Validated before advancing from step 2 (passengers) to step 3 (review & pay).
const STEP_2_FIELDS = ["passengers"] as const;

export function BookingWizard() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [created, setCreated] = useState<Booking | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    reset,
    setValue,
    getValues,
    control,
    formState: { errors, isSubmitted },
  } = useForm<CreateBookingValues>({
    resolver: zodResolver(createBookingSchema),
    defaultValues: {
      routeId: "",
      pickupDate: "",
      tripType: "ONE_WAY",
      returnDate: "",
      adultCount: 1,
      childCount: 0,
      infantCount: 0,
      paymentChannelId: "",
      notes: "",
      passengers: [],
    },
  });

  const channelsQuery = useQuery({
    queryKey: ["payment-channels"],
    queryFn: listPaymentChannels,
  });

  const routesQuery = useQuery({
    queryKey: ["available-routes"],
    queryFn: listAvailableRoutes,
  });

  // Pre-select the first payment method once channels load (don't override a
  // choice the user already made). Keeps the field valid by default — better UX
  // and no spurious "pick a method" error.
  const channels = channelsQuery.data;
  useEffect(() => {
    if (channels?.length && !getValues("paymentChannelId")) {
      setValue("paymentChannelId", String(channels[0].id));
    }
  }, [channels, getValues, setValue]);

  // Pick up a trip handed off from the public landing "Cari Tiket" form (via
  // sessionStorage, through the login bounce). Applied once on mount, then cleared.
  const prefillAppliedRef = useRef(false);
  const autoAdvancedRef = useRef(false);
  const [hadPrefill, setHadPrefill] = useState(false);
  useEffect(() => {
    if (prefillAppliedRef.current) return;
    prefillAppliedRef.current = true;
    const p = readBookingPrefill();
    if (!p) return;
    setValue("routeId", p.routeId);
    setValue("pickupDate", p.pickupDate);
    setValue("tripType", p.tripType);
    setValue("returnDate", p.returnDate);
    setValue("adultCount", p.adultCount);
    setValue("childCount", p.childCount);
    setValue("infantCount", p.infantCount);
    clearBookingPrefill();
    setHadPrefill(true);
  }, [setValue]);

  // Once the routes are loaded so the recap can resolve the route, jump a prefilled
  // trip straight to the passenger step (the trip details are already chosen).
  useEffect(() => {
    if (!hadPrefill || autoAdvancedRef.current || !routesQuery.isSuccess) return;
    autoAdvancedRef.current = true;
    trigger(STEP_1_FIELDS).then((ok) => {
      if (ok) setStep(2);
    });
  }, [hadPrefill, routesQuery.isSuccess, trigger]);

  const mutation = useMutation({
    mutationFn: (payload: CreateBookingPayload) => createBooking(payload),
    onSuccess: (booking) => setCreated(booking),
  });

  async function goNext() {
    if (step === 1) {
      if (await trigger(STEP_1_FIELDS)) setStep(2);
    } else if (step === 2) {
      if (await trigger(STEP_2_FIELDS)) setStep(3);
    }
  }

  function onSubmit(values: CreateBookingValues) {
    mutation.mutate({
      // Select/radio values are strings (RHF can't valueAsNumber those cleanly).
      routeId: Number(values.routeId),
      // datetime-local (local time) → ISO, like the admin edit form.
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
      passengers: values.passengers,
    });
  }

  function resetAll() {
    reset();
    setCreated(null);
    setStep(1);
  }

  if (created) {
    return <BookingSuccess booking={created} onReset={resetAll} />;
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? "Failed to create booking."
        : null;

  return (
    <div className="mx-auto w-full max-w-xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Book a Trip</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Fill in your trip details and we&apos;ll get you on your way.
        </p>
      </div>

      <div className="mt-5">
        <StepIndicator step={step} labels={STEP_LABELS} />
      </div>

      {/* Submit only ever fires via the explicit "Book now" button below —
          never on native form submit — so advancing from step 1 can't create a
          booking. */}
      <form onSubmit={(e) => e.preventDefault()} className="mt-6 space-y-5" noValidate>
        {errorMessage && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-400">
            {errorMessage}
          </p>
        )}

        {step === 1 ? (
          <StepTripDetails
            register={register}
            errors={errors}
            routes={routesQuery.data ?? []}
            routesLoading={routesQuery.isLoading}
            setValue={setValue}
            watch={watch}
          />
        ) : step === 2 ? (
          <StepPassengers
            control={control}
            register={register}
            errors={errors}
            watch={watch}
            getValues={getValues}
          />
        ) : (
          <StepReviewPayment
            register={register}
            errors={errors}
            watch={watch}
            submitted={isSubmitted}
            routes={routesQuery.data ?? []}
            channels={channels ?? []}
            channelsLoading={channelsQuery.isLoading}
          />
        )}

        <div className="flex gap-3 pt-1">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((step - 1) as 1 | 2)}
              className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Back
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={goNext}
              className="flex-1 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit(onSubmit)}
              disabled={mutation.isPending}
              className="flex-1 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              {mutation.isPending ? "Processing…" : "Book now"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
