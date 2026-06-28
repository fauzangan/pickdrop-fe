// Mirrors the backend route-management DTOs
// (REPOS/backend/src/modules/routes/routes.schemas.ts). Keep in sync.

import type { PageParams } from "./pagination";

export type RouteVehicleType = "BOAT" | "FAST_BOAT" | "FERRY" | "BUS" | "SHUTTLE" | "CAR" | "VAN";

// Public (no-auth) route shape served by GET /routes/public for the marketing
// landing page. A driver-free subset of the booking route (no crew identity).
export interface PublicRoute {
  id: number;
  origin: string;
  destination: string;
  // The referenced vehicle (fleet), incl. its photo — for landing/search display.
  vehicle: { id: number; name: string; type: RouteVehicleType; photoUrl: string | null };
  vehicleType: RouteVehicleType;
  vehicleName: string;
  price: number; // per passenger, one-way
}

export interface ManagedRoute {
  id: number;
  origin: string;
  destination: string;
  // The referenced vehicle (fleet) — single source of truth for the route's transport.
  vehicle: { id: number; name: string; type: RouteVehicleType; photoUrl: string | null };
  vehicleType: RouteVehicleType; // flattened from the fleet (category)
  vehicleName: string; // flattened from the fleet (unit name)
  price: number; // per passenger, one-way
  driver: { id: number; name: string } | null; // crew operating this route
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoutePayload {
  origin: string;
  destination: string;
  fleetId: number; // vehicle picked from the Vehicle (fleet) catalogue
  price: number;
  driverId?: number | null;
  isActive?: boolean;
}

export interface UpdateRoutePayload {
  origin?: string;
  destination?: string;
  fleetId?: number;
  price?: number;
  driverId?: number | null;
  isActive?: boolean;
}

export interface RouteFilters extends PageParams {
  vehicleType?: RouteVehicleType;
  isActive?: "true" | "false"; // query string literal (mirrors backend ListRoutesQuerySchema)
  search?: string;
}
