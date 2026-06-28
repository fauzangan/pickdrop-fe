// Friendly Indonesian labels for the permission catalogue codes. The codes
// themselves are the source of truth (loaded from GET /roles/permissions); this
// map only prettifies their display in the role editor. Mirrors the backend
// permission catalogue (prisma/seed.ts PERMISSIONS).
export const PERMISSION_META: Record<string, { label: string; description: string }> = {
  "booking:access": {
    label: "Akses Booking",
    description: "Membuat & melihat pesanan perjalanan miliknya sendiri.",
  },
  "booking:manage": {
    label: "Kelola Booking",
    description: "Kelola status & detail semua pesanan (operator).",
  },
  "user:manage": {
    label: "Kelola User & Role",
    description: "Kelola akun pengguna, role, dan permission.",
  },
  "transaction:manage": {
    label: "Kelola Transaksi",
    description: "Kelola pembayaran & lihat statistik dashboard.",
  },
  "driver:assign": {
    label: "Tugaskan Driver",
    description: "Menugaskan driver ke pesanan perjalanan.",
  },
  "driver:manage": {
    label: "Kelola Driver",
    description: "Kelola driver, kendaraan, dan verifikasi.",
  },
  "notification:manage": {
    label: "Kelola Notifikasi",
    description: "Menyunting template email notifikasi.",
  },
};

export function permissionLabel(code: string): string {
  return PERMISSION_META[code]?.label ?? code;
}
