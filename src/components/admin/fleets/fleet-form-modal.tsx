"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Modal } from "@/components/admin/users/modal";
import { Field, Alert, ModalActions, fieldClass, checkboxClass } from "@/components/admin/form-kit";
import { BusIcon } from "@/components/dashboard/icons";
import { fleetFormSchema, type FleetFormValues } from "@/lib/validations/fleets";
import {
  createFleet,
  updateFleet,
  uploadFleetPhoto,
  removeFleetPhoto,
} from "@/lib/api/fleets";
import { ROUTE_VEHICLE_TYPES, routeVehicleLabel } from "@/lib/routes/vehicle-types";
import { ApiError } from "@/lib/api/client";
import { mediaUrl } from "@/lib/config";
import type { ManagedFleet } from "@/types/fleets";

const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB (mirrors the backend limit)
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// One form for both create and edit. When `fleet` is given it's an edit (PATCH),
// otherwise a create (POST). The photo is uploaded separately (multipart) after the
// fleet is saved, since we need its id.
export function FleetFormModal({
  fleet,
  onClose,
}: {
  fleet?: ManagedFleet;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const isEdit = !!fleet;

  // Photo state lives outside RHF (file inputs + RHF are awkward).
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentPhoto = mediaUrl(fleet?.photoUrl);
  // What to show: the freshly-picked preview, else the existing photo (unless cleared).
  const shownPhoto = preview ?? (removePhoto ? null : currentPhoto);

  function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null;
    setPhotoError(null);
    if (!picked) return;
    if (!ACCEPTED_TYPES.includes(picked.type)) {
      setPhotoError("Format harus JPG, PNG, atau WebP.");
      return;
    }
    if (picked.size > MAX_PHOTO_BYTES) {
      setPhotoError("Ukuran foto maksimal 2 MB.");
      return;
    }
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
    setRemovePhoto(false);
  }

  function clearPhoto() {
    setFile(null);
    setPreview(null);
    setPhotoError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    // Only flag a server-side removal if there was a stored photo to begin with.
    setRemovePhoto(!!currentPhoto);
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FleetFormValues>({
    resolver: zodResolver(fleetFormSchema),
    defaultValues: {
      name: fleet?.name ?? "",
      type: fleet?.type ?? "FAST_BOAT",
      description: fleet?.description ?? "",
      isActive: fleet?.isActive ?? true,
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: FleetFormValues) => {
      const description = values.description?.trim() ?? "";
      const saved = isEdit
        ? await updateFleet(fleet.id, {
            name: values.name,
            type: values.type,
            description: description || null, // clear when emptied
            isActive: values.isActive,
          })
        : await createFleet({
            name: values.name,
            type: values.type,
            ...(description ? { description } : {}),
            isActive: values.isActive,
          });

      // Photo step (now that we have an id): upload a new file, or clear an existing one.
      if (file) {
        await uploadFleetPhoto(saved.id, file);
      } else if (removePhoto) {
        await removeFleetPhoto(saved.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-fleets"] });
      // Route form's vehicle picker reads the same catalogue.
      queryClient.invalidateQueries({ queryKey: ["all-fleets"] });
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
      description="Kendaraan (armada) yang dipakai pada rute perjalanan."
      icon={<BusIcon className="h-5 w-5" />}
      size="lg"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-3" noValidate>
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nama Kendaraan" htmlFor="name" error={errors.name?.message}>
            <input
              id="name"
              {...register("name")}
              placeholder="Ganggari Boat / Toyota HiAce"
              className={fieldClass}
            />
          </Field>

          <Field label="Tipe Kendaraan" htmlFor="type" error={errors.type?.message}>
            <select id="type" {...register("type")} className={fieldClass}>
              {ROUTE_VEHICLE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {routeVehicleLabel(t)}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field
          label="Deskripsi"
          htmlFor="description"
          optional
          hint="Fasilitas, kapasitas, dll. Ditampilkan ke customer nanti."
          error={errors.description?.message}
        >
          <textarea
            id="description"
            rows={3}
            {...register("description")}
            placeholder="Kapal cepat ber-AC, kapasitas 30 penumpang."
            className={fieldClass}
          />
        </Field>

        {/* Photo — shown on the landing page & ticket search */}
        <Field
          label="Foto Kendaraan"
          htmlFor="photo"
          optional
          hint="Tampil di halaman utama & hasil pencarian tiket. JPG/PNG/WebP, maks 2 MB."
          error={photoError ?? undefined}
        >
          <div className="flex items-center gap-3">
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
              {shownPhoto ? (
                <Image src={shownPhoto} alt="Foto kendaraan" fill sizes="96px" className="object-cover" unoptimized />
              ) : (
                <span className="grid h-full w-full place-items-center text-zinc-300 dark:text-zinc-600">
                  <BusIcon className="h-6 w-6" />
                </span>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <input
                id="photo"
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onPickFile}
                className="text-xs text-zinc-600 file:mr-2 file:rounded-md file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-emerald-700 hover:file:bg-emerald-100 dark:text-zinc-400 dark:file:bg-emerald-950/40 dark:file:text-emerald-300"
              />
              {shownPhoto && (
                <button
                  type="button"
                  onClick={clearPhoto}
                  className="self-start text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                >
                  Hapus foto
                </button>
              )}
            </div>
          </div>
        </Field>

        <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
          <input type="checkbox" {...register("isActive")} className={checkboxClass} />
          Aktif (bisa dipakai pada rute)
        </label>

        <ModalActions
          onCancel={onClose}
          submitLabel={isEdit ? "Simpan perubahan" : "Buat kendaraan"}
          pending={mutation.isPending}
        />
      </form>
    </Modal>
  );
}
