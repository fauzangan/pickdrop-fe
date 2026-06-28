"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listTemplates } from "@/lib/api/notification-templates";
import { TemplatesTable } from "@/components/admin/notification-templates/templates-table";
import { Pagination } from "@/components/pagination";
import { CountBadge, TableEmpty, TableError, TableSkeleton } from "@/components/data-table";
import { usePagination } from "@/lib/hooks/use-pagination";

export default function AdminNotificationTemplatesPage() {
  const { page, setPage, pageSize, setPageSize } = usePagination();

  const templatesQuery = useQuery({
    queryKey: ["admin-notification-templates", page, pageSize],
    queryFn: () => listTemplates({ page, pageSize }),
    placeholderData: keepPreviousData,
  });

  const templates = templatesQuery.data?.data ?? [];
  const meta = templatesQuery.data?.meta;

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Template Notifikasi</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Kelola isi email yang dikirim ke penumpang. Gunakan variabel seperti{" "}
          <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs dark:bg-zinc-800">
            {"{{customerName}}"}
          </code>{" "}
          yang otomatis terisi saat email dikirim.
        </p>
      </header>

      {templatesQuery.isLoading ? (
        <TableSkeleton columns={4} rows={pageSize <= 10 ? pageSize : 10} minWidth={640} />
      ) : templatesQuery.isError ? (
        <TableError message="Gagal memuat template. Coba muat ulang." />
      ) : templates.length === 0 ? (
        <TableEmpty title="Belum ada template" />
      ) : (
        <div className="space-y-4">
          <CountBadge count={meta?.total ?? templates.length} label="template" />
          <TemplatesTable templates={templates} />
          {meta && (
            <Pagination meta={meta} onPageChange={setPage} onPageSizeChange={setPageSize} />
          )}
        </div>
      )}
    </section>
  );
}
