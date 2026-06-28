import type { RouteVehicleType } from "@/types/routes";

// The route transport enum (mirrors the backend RouteVehicleType). Tuple drives
// the dropdown + the zod form schema; the label map gives Indonesian display copy.
export const ROUTE_VEHICLE_TYPES = [
  "BOAT",
  "FAST_BOAT",
  "FERRY",
  "BUS",
  "SHUTTLE",
  "CAR",
  "VAN",
] as const satisfies readonly RouteVehicleType[];

export const ROUTE_VEHICLE_TYPE_LABELS: Record<RouteVehicleType, string> = {
  BOAT: "Kapal",
  FAST_BOAT: "Fast Boat",
  FERRY: "Feri",
  BUS: "Bus",
  SHUTTLE: "Shuttle",
  CAR: "Mobil",
  VAN: "Van",
};

export function routeVehicleLabel(type: RouteVehicleType): string {
  return ROUTE_VEHICLE_TYPE_LABELS[type] ?? type;
}
