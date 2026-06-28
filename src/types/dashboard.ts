// Mirrors the backend dashboard DTO
// (REPOS/backend/src/modules/dashboard/dashboard.service.ts). Keep in sync.

export interface TopDriver {
  driverId: number;
  name: string;
  completedTrips: number;
}

export interface DashboardStats {
  totalBookings: number;
  activeBookings: number;
  revenue: number;
  topDriver: TopDriver | null;
  failedTransactions: number;
}
