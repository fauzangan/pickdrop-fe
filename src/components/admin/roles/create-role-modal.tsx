"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Modal } from "@/components/admin/users/modal";
import { Field, Alert, ModalActions, labelClass, fieldClass } from "@/components/admin/form-kit";
import { ShieldIcon } from "@/components/dashboard/icons";
import { PermissionChecklist } from "./permission-checklist";
import { roleFormSchema, type RoleFormValues } from "@/lib/validations/roles";
import { createRole } from "@/lib/api/roles";
import { ApiError } from "@/lib/api/client";
import type { PermissionItem } from "@/types/roles";

export function CreateRoleModal({
  permissions,
  onClose,
}: {
  permissions: PermissionItem[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RoleFormValues>({ resolver: zodResolver(roleFormSchema) });

  const mutation = useMutation({
    mutationFn: createRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] }); // user-mgmt dropdowns
      onClose();
    },
  });

  const toggle = (code: string) =>
    setSelected((s) => (s.includes(code) ? s.filter((c) => c !== code) : [...s, code]));

  function onSubmit(values: RoleFormValues) {
    mutation.mutate({
      name: values.name,
      permissionCodes: selected,
      ...(values.description ? { description: values.description } : {}),
    });
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? "Gagal membuat role."
        : null;

  return (
    <Modal
      title="Buat Role"
      description="Tentukan nama & hak akses role baru."
      icon={<ShieldIcon className="h-5 w-5" />}
      size="lg"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        <Field label="Nama Role" htmlFor="role-name" error={errors.name?.message}>
          <input id="role-name" {...register("name")} className={fieldClass} />
        </Field>

        <Field label="Deskripsi" htmlFor="role-desc" optional error={errors.description?.message}>
          <input id="role-desc" {...register("description")} className={fieldClass} />
        </Field>

        <div>
          <p className={labelClass}>Permission</p>
          <div className="mt-2">
            <PermissionChecklist permissions={permissions} selected={selected} onToggle={toggle} />
          </div>
        </div>

        <ModalActions onCancel={onClose} submitLabel="Buat role" pending={mutation.isPending} />
      </form>
    </Modal>
  );
}
