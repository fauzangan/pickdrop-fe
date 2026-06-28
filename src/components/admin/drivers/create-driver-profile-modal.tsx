"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Modal } from "@/components/admin/users/modal";
import { Field, Alert, ModalActions, ModalFooter, SecondaryButton, fieldClass } from "@/components/admin/form-kit";
import { SteeringWheelIcon } from "@/components/dashboard/icons";
import { createDriverProfileSchema, type CreateDriverProfileValues } from "@/lib/validations/drivers";
import { createDriverProfile, listEligibleUsers } from "@/lib/api/drivers";
import { ApiError } from "@/lib/api/client";

export function CreateDriverProfileModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const eligibleQuery = useQuery({ queryKey: ["driver-eligible-users"], queryFn: listEligibleUsers });
  const eligible = eligibleQuery.data ?? [];

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateDriverProfileValues>({ resolver: zodResolver(createDriverProfileSchema) });

  const mutation = useMutation({
    mutationFn: createDriverProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-drivers"] });
      onClose();
    },
  });

  function onSubmit(values: CreateDriverProfileValues) {
    mutation.mutate({
      userId: values.userId,
      ...(values.licenseNumber ? { licenseNumber: values.licenseNumber } : {}),
    });
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? "Gagal membuat profil driver."
        : null;

  return (
    <Modal
      title="Tambah Profil Driver"
      description="Aktifkan user role Driver agar bisa ditugaskan ke rute."
      icon={<SteeringWheelIcon className="h-5 w-5" />}
      onClose={onClose}
    >
      {eligibleQuery.isLoading ? (
        <p className="text-sm text-zinc-500">Memuat user…</p>
      ) : eligible.length === 0 ? (
        <div className="space-y-4">
          <Alert variant="warning">
            Semua user dengan role Driver sudah punya profil. Buat user role Driver dulu di User
            Management.
          </Alert>
          <ModalFooter>
            <SecondaryButton onClick={onClose}>Tutup</SecondaryButton>
          </ModalFooter>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
          {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

          <Field label="User (role Driver)" htmlFor="userId" error={errors.userId?.message}>
            <select
              id="userId"
              defaultValue=""
              {...register("userId", { valueAsNumber: true })}
              className={fieldClass}
            >
              <option value="" disabled>
                Pilih user…
              </option>
              {eligible.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} · {u.email}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Nomor SIM"
            htmlFor="licenseNumber"
            optional
            error={errors.licenseNumber?.message}
          >
            <input id="licenseNumber" {...register("licenseNumber")} className={fieldClass} />
          </Field>

          <ModalActions onCancel={onClose} submitLabel="Buat profil" pending={mutation.isPending} />
        </form>
      )}
    </Modal>
  );
}
