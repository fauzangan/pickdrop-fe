import { apiFetch } from "./client";
import type {
  ManagedFleet,
  CreateFleetPayload,
  UpdateFleetPayload,
  FleetFilters,
} from "@/types/fleets";
import type { Paginated } from "@/types/pagination";

// Backend wraps single-resource responses in a { data } envelope; lists return
// { data, meta } directly.
interface ApiData<T> {
  data: T;
}

function buildQuery(filters: FleetFilters): string {
  const params = new URLSearchParams();
  if (filters.type) params.set("type", filters.type);
  if (filters.isActive) params.set("isActive", filters.isActive);
  if (filters.search) params.set("search", filters.search);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("pageSize", String(filters.pageSize));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export async function listFleets(filters: FleetFilters = {}): Promise<Paginated<ManagedFleet>> {
  return apiFetch<Paginated<ManagedFleet>>(`/fleets${buildQuery(filters)}`);
}

// Full list (not paginated) for the route form's vehicle picker, which needs every
// option at once. Requests a large page; fleets realistically number < 100.
export async function listAllFleets(): Promise<ManagedFleet[]> {
  const res = await apiFetch<Paginated<ManagedFleet>>("/fleets?pageSize=100");
  return res.data;
}

export async function createFleet(payload: CreateFleetPayload): Promise<ManagedFleet> {
  const res = await apiFetch<ApiData<ManagedFleet>>("/fleets", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateFleet(id: number, payload: UpdateFleetPayload): Promise<ManagedFleet> {
  const res = await apiFetch<ApiData<ManagedFleet>>(`/fleets/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteFleet(id: number): Promise<void> {
  await apiFetch<null>(`/fleets/${id}`, { method: "DELETE" });
}

// Upload a vehicle photo (multipart). The client omits the JSON Content-Type for
// FormData bodies so the browser sets the multipart boundary.
export async function uploadFleetPhoto(id: number, file: File): Promise<ManagedFleet> {
  const form = new FormData();
  form.append("photo", file);
  const res = await apiFetch<ApiData<ManagedFleet>>(`/fleets/${id}/photo`, {
    method: "POST",
    body: form,
  });
  return res.data;
}

export async function removeFleetPhoto(id: number): Promise<ManagedFleet> {
  const res = await apiFetch<ApiData<ManagedFleet>>(`/fleets/${id}/photo`, {
    method: "DELETE",
  });
  return res.data;
}
