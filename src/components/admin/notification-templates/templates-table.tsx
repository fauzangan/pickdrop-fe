import type { NotificationTemplate } from "@/types/notification-templates";
import { notificationTypeLabel } from "@/lib/notifications/templates";
import {
  TableCard,
  Thead,
  Th,
  Tbody,
  Tr,
  tdClass,
  tdAccentClass,
  RowLink,
} from "@/components/data-table";

const activeBadge = "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400";
const inactiveBadge = "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300";

export function TemplatesTable({ templates }: { templates: NotificationTemplate[] }) {
  return (
    <TableCard minWidth={640}>
      <Thead>
        <Th>Tipe</Th>
        <Th>Subjek</Th>
        <Th>Status</Th>
        <Th className="text-right">
          <span className="sr-only">Aksi</span>
        </Th>
      </Thead>
      <Tbody>
        {templates.map((t, i) => (
          <Tr key={t.id} index={i}>
            <td className={`${tdAccentClass} font-medium text-zinc-900 dark:text-zinc-100`}>
              {notificationTypeLabel(t.type)}
            </td>
            <td className={`${tdClass} max-w-xs truncate text-zinc-600 dark:text-zinc-300`}>
              {t.subject}
            </td>
            <td className={tdClass}>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  t.isActive ? activeBadge : inactiveBadge
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${t.isActive ? "bg-emerald-500" : "bg-zinc-400"}`}
                  aria-hidden
                />
                {t.isActive ? "Aktif" : "Nonaktif"}
              </span>
            </td>
            <td className={`${tdClass} text-right`}>
              <RowLink href={`/admin/notification-templates/${t.id}`}>Sunting</RowLink>
            </td>
          </Tr>
        ))}
      </Tbody>
    </TableCard>
  );
}
