"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Modal } from "./modal";
import { Field, Alert, ModalActions, ModalFooter, PrimaryButton, fieldClass } from "@/components/admin/form-kit";
import { ShieldIcon } from "@/components/dashboard/icons";
import { resetPasswordSchema, type ResetPasswordValues } from "@/lib/validations/users";
import { resetUserPassword } from "@/lib/api/users";
import { ApiError } from "@/lib/api/client";
import type { ManagedUser } from "@/types/users";

export function ResetPasswordModal({
  user,
  onClose,
}: {
  user: ManagedUser;
  onClose: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema) });

  const mutation = useMutation({
    mutationFn: (values: ResetPasswordValues) => resetUserPassword(user.id, values.password),
  });

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? "Gagal mengubah password."
        : null;

  return (
    <Modal
      title={`Reset password — ${user.name}`}
      description="Atur ulang kata sandi pengguna."
      icon={<ShieldIcon className="h-5 w-5" />}
      onClose={onClose}
    >
      {mutation.isSuccess ? (
        <div className="space-y-4">
          <Alert variant="success">Password untuk {user.email} berhasil diubah.</Alert>
          <ModalFooter>
            <PrimaryButton onClick={onClose}>Selesai</PrimaryButton>
          </ModalFooter>
        </div>
      ) : (
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-3" noValidate>
          {errorMessage && <Alert variant="error">{errorMessage}</Alert>}
          <Field label="Password baru" htmlFor="password" error={errors.password?.message}>
            <input id="password" type="text" {...register("password")} className={fieldClass} />
          </Field>
          <ModalActions onCancel={onClose} submitLabel="Simpan password" pending={mutation.isPending} />
        </form>
      )}
    </Modal>
  );
}
