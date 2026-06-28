"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getTemplate } from "@/lib/api/notification-templates";
import { TemplateEditor } from "@/components/admin/notification-templates/template-editor";
import { notificationTypeLabel } from "@/lib/notifications/templates";

export default function AdminNotificationTemplateDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const enabled = Number.isFinite(id);

  const templateQuery = useQuery({
    queryKey: ["admin-notification-template", id],
    queryFn: () => getTemplate(id),
    enabled,
  });

  const backLink = (
    <Link
      href="/admin/notification-templates"
      className="text-sm font-medium text-emerald-600 hover:underline"
    >
      ← Kembali ke daftar
    </Link>
  );

  if (templateQuery.isLoading) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-zinc-500">Memuat template…</p>
      </div>
    );
  }

  if (templateQuery.isError || !templateQuery.data) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-red-600">Template tidak ditemukan.</p>
      </div>
    );
  }

  const template = templateQuery.data;

  return (
    <div className="space-y-5">
      {backLink}

      <header>
        <h1 className="text-xl font-semibold tracking-tight">
          {notificationTypeLabel(template.type)}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Sunting subjek &amp; isi email, lalu lihat pratinjau hasil render variabelnya.
        </p>
      </header>

      {/* key forces a fresh form mount when navigating between templates */}
      <TemplateEditor key={template.id} template={template} />
    </div>
  );
}
