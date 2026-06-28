"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Modal } from "@/components/admin/users/modal";
import { Field, Alert, ModalActions, fieldClass, checkboxClass } from "@/components/admin/form-kit";
import { MapPinIcon } from "@/components/dashboard/icons";
import { routeFormSchema, type RouteFormValues } from "@/lib/validations/routes";
import { createRoute, updateRoute } from "@/lib/api/routes";
import { listAllDrivers } from "@/lib/api/drivers";
import { listAllFleets } from "@/lib/api/fleets";
import { routeVehicleLabel } from "@/lib/routes/vehicle-types";
import { ApiError } from "@/lib/api/client";
import type { ManagedRoute } from "@/types/routes";

// One form for both create and edit. When `route` is given it's an edit (PATCH),
// otherwise a create (POST).
export function RouteFormModal({
  route,
  onClose,
}: {
  route?: ManagedRoute;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const isEdit = !!route;

  const driversQuery = useQuery({ queryKey: ["all-drivers"], queryFn: listAllDrivers });
  const fleetsQuery = useQuery({ queryKey: ["all-fleets"], queryFn: listAllFleets });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RouteFormValues>({
    resolver: zodResolver(routeFormSchema),
    defaultValues: {
      origin: route?.origin ?? "",
      destination: route?.destination ?? "",
      fleetId: route?.vehicle ? String(route.vehicle.id) : "",
      price: route?.price ?? undefined,
      driverId: route?.driver ? String(route.driver.id) : "",
      isActive: route?.isActive ?? true,
    },
  });

  const mutation = useMutation({
    mutationFn: ({ driverId, fleetId, ...rest }: RouteFormValues) => {
      // "" → null clears the route's driver; otherwise convert the select to a number.
      const payload = { ...rest, fleetId: Number(fleetId), driverId: driverId ? Number(driverId) : null };
      return isEdit ? updateRoute(route.id, payload) : createRoute(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-routes"] });
      onClose();
    },
  });

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? "Gagal menyimpan rute."
        : null;

  return (
    <Modal
      title={isEdit ? "Edit Rute" : "Tambah Rute"}
      description="Rute perjalanan tetap yang bisa dipesan customer."
      icon={<MapPinIcon className="h-5 w-5" />}
      size="lg"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-3" noValidate>
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Asal" htmlFor="origin" error={errors.origin?.message}>
            <input
              id="origin"
              {...register("origin")}
              placeholder="Bali (Padang Bai)"
              className={fieldClass}
            />
          </Field>

          <Field label="Tujuan" htmlFor="destination" error={errors.destination?.message}>
            <input
              id="destination"
              {...register("destination")}
              placeholder="Gili Trawangan"
              className={fieldClass}
            />
          </Field>
        </div>

        <Field
          label="Kendaraan"
          htmlFor="fleetId"
          error={errors.fleetId?.message}
          hint="Kelola daftar kendaraan di menu Vehicle Management."
        >
          <select id="fleetId" {...register("fleetId")} className={fieldClass}>
            <option value="">
              {fleetsQuery.isLoading ? "Memuat kendaraan…" : "Pilih kendaraan"}
            </option>
            {(fleetsQuery.data ?? []).map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} · {routeVehicleLabel(f.type)}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Harga (per penumpang)" htmlFor="price" error={errors.price?.message}>
          <input
            id="price"
            type="number"
            min={0}
            step={1000}
            {...register("price", { valueAsNumber: true })}
            placeholder="250000"
            className={fieldClass}
          />
        </Field>

        <Field
          label="Driver / Kru"
          htmlFor="driverId"
          optional
          hint="Satu driver bisa membawa banyak penumpang pada rute ini."
        >
          <select id="driverId" {...register("driverId")} className={fieldClass}>
            <option value="">{driversQuery.isLoading ? "Memuat driver…" : "Tanpa driver"}</option>
            {(driversQuery.data ?? []).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </Field>

        <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
          <input type="checkbox" {...register("isActive")} className={checkboxClass} />
          Aktif (bisa dipesan customer)
        </label>

        <ModalActions
          onCancel={onClose}
          submitLabel={isEdit ? "Simpan perubahan" : "Buat rute"}
          pending={mutation.isPending}
        />
      </form>
    </Modal>
  );
}
