"use client";

import type {
  Control,
  FieldErrors,
  UseFormRegister,
  UseFormWatch,
  UseFormGetValues,
} from "react-hook-form";
import type { CreateBookingValues } from "@/lib/validations/customer-booking";
import { PassengerFields } from "./passenger-fields";

// Step 2 — name every traveller (Title + Full Name). The row count is sized to the
// passenger totals chosen in step 1 (this step remounts on entry).
export function StepPassengers({
  control,
  register,
  errors,
  watch,
  getValues,
}: {
  control: Control<CreateBookingValues>;
  register: UseFormRegister<CreateBookingValues>;
  errors: FieldErrors<CreateBookingValues>;
  watch: UseFormWatch<CreateBookingValues>;
  getValues: UseFormGetValues<CreateBookingValues>;
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-zinc-500">
        Enter the details of each passenger as they appear on their ID or passport.
      </p>
      <PassengerFields
        control={control}
        register={register}
        errors={errors}
        getValues={getValues}
        adultCount={watch("adultCount")}
        childCount={watch("childCount")}
        infantCount={watch("infantCount")}
        sync
      />
    </div>
  );
}
