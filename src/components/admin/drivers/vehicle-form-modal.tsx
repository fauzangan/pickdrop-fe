"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Modal } from "@/components/admin/users/modal";
import { Field, Alert, ModalActions, fieldClass } from "@/components/admin/form-kit";
import { CarIcon } from "@/components/dashboard/icons";
import { vehicleSchema, type VehicleValues } from "@/lib/validations/drivers";
import { addVehicle, updateVehicle } from "@/lib/api/drivers";
import { VEHICLE_TYPES } from "@/lib/bookings/status";
import { ApiError } from "@/lib/api/client";
import type { Vehicle, VehiclePayload } from "@/types/drivers";

// Strips empty optional strings so the backend (which requires min(1) when present)
// doesn't reject blank brand/model/color.
function clean(values: VehicleValues): VehiclePayload {
  return {
    plateNumber: values.plateNumber,
    type: values.type,
    ...(values.brand ? { brand: values.brand } : {}),
    ...(values.model ? { model: values.model } : {}),
    ...(values.color ? { color: values.color } : {}),
  };
}

export function VehicleFormModal({
  driverId,
  vehicle,
  onClose,
}: {
  driverId: number;
  vehicle: Vehicle | null; // null = add, otherwise edit
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const isEdit = vehicle !== null;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VehicleValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: vehicle
      ? {
          plateNumber: vehicle.plateNumber,
          type: vehicle.type,
          brand: vehicle.brand ?? "",
          model: vehicle.model ?? "",
          color: vehicle.color ?? "",
        }
      : { type: "CAR" },
  });

  const mutation = useMutation({
    mutationFn: (values: VehicleValues) =>
      isEdit ? updateVehicle(driverId, vehicle.id, clean(values)) : addVehicle(driverId, clean(values)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-driver", driverId] });
      onClose();
    },
  });

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? "Gagal menyimpan kendaraan."
        : null;

  return (
    <Modal
      title={isEdit ? "Edit Kendaraan" : "Tambah Kendaraan"}
      description="Data kendaraan yang dioperasikan driver."
      icon={<CarIcon className="h-5 w-5" />}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-3" noValidate>
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nomor plat" htmlFor="plateNumber" error={errors.plateNumber?.message}>
            <input id="plateNumber" {...register("plateNumber")} className={fieldClass} />
          </Field>

          <Field label="Jenis" htmlFor="type" error={errors.type?.message}>
            <select id="type" {...register("type")} className={fieldClass}>
              {VEHICLE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Merek" htmlFor="brand">
            <input id="brand" {...register("brand")} className={fieldClass} />
          </Field>
          <Field label="Model" htmlFor="model">
            <input id="model" {...register("model")} className={fieldClass} />
          </Field>
          <Field label="Warna" htmlFor="color">
            <input id="color" {...register("color")} className={fieldClass} />
          </Field>
        </div>

        <ModalActions onCancel={onClose} submitLabel="Simpan" pending={mutation.isPending} />
      </form>
    </Modal>
  );
}
