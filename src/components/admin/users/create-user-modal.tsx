"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Modal } from "./modal";
import { Field, Alert, ModalActions, fieldClass } from "@/components/admin/form-kit";
import { UsersIcon } from "@/components/dashboard/icons";
import { createUserSchema, type CreateUserValues } from "@/lib/validations/users";
import { createUser } from "@/lib/api/users";
import { ApiError } from "@/lib/api/client";
import type { RoleOption } from "@/types/users";

export function CreateUserModal({
  roles,
  onClose,
}: {
  roles: RoleOption[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { roleId: roles[0]?.id },
  });

  const mutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      onClose();
    },
  });

  function onSubmit(values: CreateUserValues) {
    mutation.mutate({
      name: values.name,
      email: values.email,
      password: values.password,
      roleId: values.roleId,
      ...(values.phone ? { phone: values.phone } : {}),
    });
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? "Gagal membuat user."
        : null;

  return (
    <Modal
      title="Tambah User"
      description="Buat akun pengguna baru."
      icon={<UsersIcon className="h-5 w-5" />}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        <Field label="Nama" htmlFor="name" error={errors.name?.message}>
          <input id="name" {...register("name")} className={fieldClass} />
        </Field>

        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <input id="email" type="email" {...register("email")} className={fieldClass} />
        </Field>

        <Field label="Telepon" htmlFor="phone" optional error={errors.phone?.message}>
          <input id="phone" {...register("phone")} className={fieldClass} />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Role" htmlFor="roleId" error={errors.roleId?.message}>
            <select
              id="roleId"
              {...register("roleId", { valueAsNumber: true })}
              className={fieldClass}
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Password" htmlFor="password" error={errors.password?.message}>
            <input id="password" type="text" {...register("password")} className={fieldClass} />
          </Field>
        </div>

        <ModalActions onCancel={onClose} submitLabel="Buat user" pending={mutation.isPending} />
      </form>
    </Modal>
  );
}
