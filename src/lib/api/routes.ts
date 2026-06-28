import { apiFetch } from "./client";
import type {
  ManagedRoute,
  PublicRoute,
  CreateRoutePayload,
  UpdateRoutePayload,
  RouteFilters,
} from "@/types/routes";
import type { BookingRoute } from "@/types/bookings";
import type { Paginated } from "@/types/pagination";

interface ApiData<T> {
  data: T;
}

// Customer-facing: active routes for the booking form (auth-only, no pagination).
// Shape matches the booking DTO's `route` (BookingRoute).
export async function listAvailableRoutes(): Promise<BookingRoute[]> {
  const res = await apiFetch<ApiData<BookingRoute[]>>("/routes/available");
  return res.data;
}

// Public (NO auth): active routes for the marketing landing booking-search form.
// `auth: false` skips the Bearer token so logged-out visitors can fetch it.
export async function listPublicRoutes(): Promise<PublicRoute[]> {
  const res = await apiFetch<ApiData<PublicRoute[]>>("/routes/public", { auth: false });
  return res.data;
}

function buildQuery(filters: RouteFilters): string {
  const params = new URLSearchParams();
  if (filters.vehicleType) params.set("vehicleType", filters.vehicleType);
  if (filters.isActive) params.set("isActive", filters.isActive);
  if (filters.search) params.set("search", filters.search);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("pageSize", String(filters.pageSize));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export async function listRoutes(filters: RouteFilters = {}): Promise<Paginated<ManagedRoute>> {
  return apiFetch<Paginated<ManagedRoute>>(`/routes${buildQuery(filters)}`);
}

export async function getRoute(id: number): Promise<ManagedRoute> {
  const res = await apiFetch<ApiData<ManagedRoute>>(`/routes/${id}`);
  return res.data;
}

export async function createRoute(payload: CreateRoutePayload): Promise<ManagedRoute> {
  const res = await apiFetch<ApiData<ManagedRoute>>("/routes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateRoute(id: number, payload: UpdateRoutePayload): Promise<ManagedRoute> {
  const res = await apiFetch<ApiData<ManagedRoute>>(`/routes/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteRoute(id: number): Promise<void> {
  await apiFetch<null>(`/routes/${id}`, { method: "DELETE" });
}
