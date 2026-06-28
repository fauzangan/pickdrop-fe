import type { NotificationType } from "@/types/notification-templates";

// Indonesian, passenger-transport labels per notification event (one row per type).
export const NOTIFICATION_TYPE_META: Record<
  NotificationType,
  { label: string; description: string }
> = {
  BOOKING_CREATED: {
    label: "Pesanan Dibuat",
    description: "Dikirim saat penumpang membuat pesanan (menunggu pembayaran).",
  },
  PAYMENT_SUCCESS: {
    label: "Pembayaran Berhasil",
    description: "Dikirim saat pembayaran perjalanan dikonfirmasi.",
  },
  DRIVER_ASSIGNED: {
    label: "Driver Ditugaskan",
    description: "Dikirim saat driver ditugaskan untuk menjemput penumpang.",
  },
  BOOKING_COMPLETED: {
    label: "Perjalanan Selesai",
    description: "Dikirim saat perjalanan selesai.",
  },
  BOOKING_CANCELLED: {
    label: "Pesanan Dibatalkan",
    description: "Dikirim saat pesanan perjalanan dibatalkan.",
  },
};

export function notificationTypeLabel(type: NotificationType): string {
  return NOTIFICATION_TYPE_META[type]?.label ?? type;
}

// Mirrors the backend AVAILABLE_VARIABLES — tokens an editor can drop into a template.
export const AVAILABLE_VARIABLES: { token: string; description: string }[] = [
  { token: "{{customerName}}", description: "Nama penumpang/pemesan" },
  { token: "{{bookingCode}}", description: "Kode pesanan, mis. PD-20260612-ABC123" },
  { token: "{{driverName}}", description: 'Nama driver yang ditugaskan (default "Driver")' },
];
