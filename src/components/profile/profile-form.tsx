"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfile } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useAuthStore } from "@/lib/auth/store";
import { updateProfileSchema, type UpdateProfileValues } from "@/lib/validations/profile";
import type { AuthUser } from "@/types/auth";

const fieldCls =
  "mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900";

export function ProfileForm({ user }: { user: AuthUser }) {
  const setUser = useAuthStore((state) => state.setUser);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateProfileValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name: user.name, phone: user.phone ?? "" },
  });

  const mutation = useMutation({
    mutationFn: (values: UpdateProfileValues) =>
      updateProfile({
        name: values.name,
        // Empty string would fail the backend's min(5) — omit it instead.
        phone: values.phone?.trim() ? values.phone.trim() : undefined,
      }),
    onSuccess: (updated) => {
      setUser(updated); // header/nav reflect the new name immediately
      queryClient.invalidateQueries({ queryKey: ["me"] });
      reset({ name: updated.name, phone: updated.phone ?? "" });
    },
  });

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? "Failed to save profile."
        : null;

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-3" noValidate>
      {mutation.isSuccess && (
        <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
          Profile updated successfully.
        </p>
      )}
      {errorMessage && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-400">
          {errorMessage}
        </p>
      )}
      <div>
        <label htmlFor="name" className="block text-sm font-medium">
          Name
        </label>
        <input id="name" type="text" {...register("name")} className={fieldCls} />
        {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
      </div>
      <div>
        <label htmlFor="phone" className="block text-sm font-medium">
          Phone <span className="text-zinc-400">(optional)</span>
        </label>
        <input id="phone" type="tel" {...register("phone")} className={fieldCls} />
        {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
      </div>
      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
        >
          {mutation.isPending ? "Saving…" : "Save profile"}
        </button>
      </div>
    </form>
  );
}
