// Mirrors the backend driver-management DTOs
// (REPOS/backend/src/modules/drivers/drivers.schemas.ts). Keep in sync.

import type { DriverStatus, VehicleType } from "./bookings";
import type { PageParams } from "./pagination";

export interface Vehicle {
  id: number;
  plateNumber: string;
  type: VehicleType;
  brand: string | null;
  model: string | null;
  color: string | null;
}

// The enriched driver list item — a structural superset of the assign-picker's
// DriverListItem (types/bookings.ts), so it powers both the management list and
// the assignment dropdown.
export interface ManagedDriver {
  id: number;
  userId: number;
  name: string;
  email: string;
  phone: string | null;
  licenseNumber: string | null;
  status: DriverStatus;
  isVerified: boolean;
  verifiedAt: string | null;
  hasActiveJob: boolean;
  vehicles: Vehicle[];
}

export interface DriverHistoryItem {
  id: number;
  bookingCode: string;
  status: { code: string; name: string };
  pickupDate: string;
  completedAt: string | null;
  createdAt: string;
}

export interface DriverDetail extends ManagedDriver {
  history: DriverHistoryItem[];
}

export interface EligibleUser {
  id: number;
  name: string;
  email: string;
}

// Operator can only set AVAILABLE / OFF_DUTY (ON_JOB is system-managed).
export type SettableDriverStatus = "AVAILABLE" | "OFF_DUTY";

export interface DriverFilters extends PageParams {
  status?: DriverStatus;
  verified?: "true" | "false";
  search?: string;
}

export interface CreateDriverProfilePayload {
  userId: number;
  licenseNumber?: string;
}

export interface VehiclePayload {
  plateNumber: string;
  type: VehicleType;
  brand?: string;
  model?: string;
  color?: string;
}

export type UpdateVehiclePayload = Partial<VehiclePayload>;
