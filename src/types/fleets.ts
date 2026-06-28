// Mirrors the backend fleet (vehicle catalogue) DTOs
// (REPOS/backend/src/modules/fleets/fleets.schemas.ts). Keep in sync.
// UI calls this "Vehicle" / "Kendaraan"; the backend model is `Fleet`.

import type { PageParams } from "./pagination";
import type { RouteVehicleType } from "./routes";

export interface ManagedFleet {
  id: number;
  name: string; // specific unit name (e.g. Ganggari Boat, Toyota HiAce)
  type: RouteVehicleType; // category (Fast Boat, Ferry, Shuttle, …)
  photoUrl: string | null; // "/uploads/<file>" path, set via the photo endpoint
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFleetPayload {
  name: string;
  type: RouteVehicleType;
  description?: string;
  isActive?: boolean;
}

export interface UpdateFleetPayload {
  name?: string;
  type?: RouteVehicleType;
  description?: string | null; // null clears the description
  isActive?: boolean;
}

export interface FleetFilters extends PageParams {
  type?: RouteVehicleType;
  isActive?: "true" | "false"; // query string literal (mirrors backend ListFleetsQuerySchema)
  search?: string;
}
