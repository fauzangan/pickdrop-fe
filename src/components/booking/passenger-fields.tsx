"use client";

import { useEffect, useRef } from "react";
import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormGetValues,
  type FieldValues,
  type ArrayPath,
  type Path,
  type FieldArray,
} from "react-hook-form";
import { PASSENGER_TITLES } from "@/lib/bookings/passengers";

// Both booking forms (the logged-in wizard and the guest checkout) carry a
// `passengers: { title, fullName }[]` field, so this list is shared. The generic is
// constrained to that shape; the few `as` casts are RHF's nested-path limitation.
interface PassengerShape {
  passengers: { title: string; fullName: string }[];
}

const fieldCls =
  "mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900";

// Label a row by its passenger category, derived from the counts: the first
// `adultCount` rows are Adults, then Children, then Infants.
function passengerLabel(index: number, adultCount: number, childCount: number): string {
  if (index < adultCount) return `Adult ${index + 1}`;
  if (index < adultCount + childCount) return `Child ${index - adultCount + 1}`;
  return `Infant ${index - adultCount - childCount + 1}`;
}

export function PassengerFields<T extends FieldValues & PassengerShape>({
  control,
  register,
  errors,
  getValues,
  adultCount,
  childCount,
  infantCount,
  sync = false,
}: {
  control: Control<T>;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  getValues?: UseFormGetValues<T>;
  adultCount: number;
  childCount: number;
  infantCount: number;
  // When true, resize the array to the passenger totals on mount (the wizard, where
  // counts are editable on the previous step). The guest checkout sizes it once via
  // defaultValues and leaves this false.
  sync?: boolean;
}) {
  const { fields, replace } = useFieldArray<T, ArrayPath<T>>({
    control,
    name: "passengers" as ArrayPath<T>,
  });
  const total = adultCount + childCount + infantCount;

  // Resize to `total`, preserving any already-typed values. A ref guards against
  // React StrictMode's double-invoked effect (which would otherwise duplicate rows);
  // `replace` (not append/remove) sets the exact array in one shot.
  const syncedTo = useRef(-1);
  useEffect(() => {
    if (!sync || syncedTo.current === total) return;
    syncedTo.current = total;
    const current = (getValues?.("passengers" as Path<T>) ?? []) as PassengerShape["passengers"];
    const next = Array.from({ length: total }, (_, i) => ({
      title: current[i]?.title ?? "Mr",
      fullName: current[i]?.fullName ?? "",
    }));
    replace(next as FieldArray<T, ArrayPath<T>>[]);
  }, [total, sync, replace, getValues]);

  // RHF can't type nested array errors through the generic — read them loosely.
  const rowErrors = (errors.passengers ?? []) as { fullName?: { message?: string } }[] | undefined;
  const arrayError = (errors.passengers as { message?: string } | undefined)?.message;

  return (
    <div className="space-y-3">
      {fields.map((field, i) => (
        <div
          key={field.id}
          className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            {passengerLabel(i, adultCount, childCount)}
          </p>
          <div className="mt-1 grid gap-3 sm:grid-cols-[7rem_1fr]">
            <div>
              <label htmlFor={`passenger-${i}-title`} className="block text-xs text-zinc-500">
                Title
              </label>
              <select
                id={`passenger-${i}-title`}
                className={fieldCls}
                {...register(`passengers.${i}.title` as Path<T>)}
              >
                {PASSENGER_TITLES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`passenger-${i}-name`} className="block text-xs text-zinc-500">
                Full name
              </label>
              <input
                id={`passenger-${i}-name`}
                type="text"
                placeholder="As on ID / passport"
                className={fieldCls}
                {...register(`passengers.${i}.fullName` as Path<T>)}
              />
              {rowErrors?.[i]?.fullName?.message && (
                <p className="mt-1 text-xs text-red-600">{rowErrors[i]!.fullName!.message}</p>
              )}
            </div>
          </div>
        </div>
      ))}
      {arrayError && <p className="text-xs text-red-600">{arrayError}</p>}
    </div>
  );
}
