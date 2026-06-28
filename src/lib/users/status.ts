import type { UserStatus } from "@/types/users";

// Badge styling + Indonesian labels for user statuses (mirrors the StatusBadge
// approach used for bookings).
export const USER_STATUS_META: Record<UserStatus, { label: string; badge: string }> = {
  ACTIVE: {
    label: "Aktif",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400",
  },
  SUSPENDED: {
    label: "Ditangguhkan",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400",
  },
  INACTIVE: {
    label: "Nonaktif",
    badge: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  },
};

export const USER_STATUSES: UserStatus[] = ["ACTIVE", "SUSPENDED", "INACTIVE"];

export function userStatusLabel(status: UserStatus): string {
  return USER_STATUS_META[status]?.label ?? status;
}
