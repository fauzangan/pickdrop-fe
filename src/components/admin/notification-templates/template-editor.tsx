"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTemplate, previewTemplate } from "@/lib/api/notification-templates";
import { ApiError } from "@/lib/api/client";
import {
  updateTemplateSchema,
  type UpdateTemplateValues,
} from "@/lib/validations/notification-templates";
import type { NotificationTemplate } from "@/types/notification-templates";
import { TemplatePreview } from "./template-preview";
import { TemplateVariables } from "./template-variables";

const fieldCls =
  "mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900";

export function TemplateEditor({ template }: { template: NotificationTemplate }) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors },
  } = useForm<UpdateTemplateValues>({
    resolver: zodResolver(updateTemplateSchema),
    defaultValues: {
      subject: template.subject,
      bodyHtml: template.bodyHtml,
      isActive: template.isActive,
    },
  });

  const preview = useMutation({ mutationFn: previewTemplate });

  const save = useMutation({
    mutationFn: (values: UpdateTemplateValues) => updateTemplate(template.id, values),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["admin-notification-templates"] });
      queryClient.setQueryData(["admin-notification-template", template.id], updated);
      // Rebase the form so the "saved" state is clean, then refresh the preview.
      reset({ subject: updated.subject, bodyHtml: updated.bodyHtml, isActive: updated.isActive });
      preview.mutate({ subject: updated.subject, bodyHtml: updated.bodyHtml });
    },
  });

  // Render the initial preview from the saved values once per template.
  useEffect(() => {
    preview.mutate({ subject: template.subject, bodyHtml: template.bodyHtml });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template.id]);

  function refreshPreview() {
    const { subject, bodyHtml } = getValues();
    preview.mutate({ subject, bodyHtml });
  }

  const saveError =
    save.error instanceof ApiError
      ? save.error.message
      : save.error
        ? "Gagal menyimpan template."
        : null;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Editor */}
      <form onSubmit={handleSubmit((values) => save.mutate(values))} className="space-y-4" noValidate>
        {saveError && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-400">
            {saveError}
          </p>
        )}
        {save.isSuccess && (
          <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            Template tersimpan.
          </p>
        )}

        <div>
          <label htmlFor="subject" className="block text-sm font-medium">
            Subjek
          </label>
          <input id="subject" {...register("subject")} className={fieldCls} />
          {errors.subject && (
            <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="bodyHtml" className="block text-sm font-medium">
            Isi email (HTML)
          </label>
          <textarea
            id="bodyHtml"
            rows={12}
            {...register("bodyHtml")}
            className={`${fieldCls} font-mono`}
          />
          {errors.bodyHtml && (
            <p className="mt-1 text-xs text-red-600">{errors.bodyHtml.message}</p>
          )}
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
            />
            Aktif
          </label>
          <p className="mt-1 text-xs text-zinc-500">
            Saat nonaktif, sistem memakai template bawaan dari kode.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={save.isPending}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
          >
            {save.isPending ? "Menyimpan…" : "Simpan"}
          </button>
          <button
            type="button"
            onClick={refreshPreview}
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Perbarui pratinjau
          </button>
        </div>
      </form>

      {/* Preview + variable reference */}
      <div className="space-y-4">
        <TemplatePreview
          result={preview.data}
          isPending={preview.isPending}
          isError={preview.isError}
        />
        <TemplateVariables />
      </div>
    </div>
  );
}
