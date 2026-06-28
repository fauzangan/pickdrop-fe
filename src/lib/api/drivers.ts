import { apiFetch } from "./client";
import type {
  ManagedDriver,
  DriverDetail,
  EligibleUser,
  DriverFilters,
  CreateDriverProfilePayload,
  VehiclePayload,
  UpdateVehiclePayload,
  Vehicle,
  SettableDriverStatus,
} from "@/types/drivers";
import type { Paginated } from "@/types/pagination";

// Backend wraps responses in a { data } envelope.
interface ApiData<T> {
  data: T;
}

function toQuery(filters: DriverFilters): string {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.verified) params.set("verified", filters.verified);
  if (filters.search) params.set("search", filters.search);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("pageSize", String(filters.pageSize));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

// Paginated driver list — used by the management page.
export async function listDrivers(filters: DriverFilters = {}): Promise<Paginated<ManagedDriver>> {
  return apiFetch<Paginated<ManagedDriver>>(`/drivers${toQuery(filters)}`);
}

// Full driver list (not paginated) for the assign-driver pickers, which need every
// candidate at once. Requests a large page; drivers realistically number < 100.
export async function listAllDrivers(): Promise<ManagedDriver[]> {
  const res = await apiFetch<Paginated<ManagedDriver>>("/drivers?pageSize=100");
  return res.data;
}

export async function getDriver(id: number): Promise<DriverDetail> {
  const res = await apiFetch<ApiData<DriverDetail>>(`/drivers/${id}`);
  return res.data;
}

export async function listEligibleUsers(): Promise<EligibleUser[]> {
  const res = await apiFetch<ApiData<EligibleUser[]>>("/drivers/eligible-users");
  return res.data;
}

export async function createDriverProfile(payload: CreateDriverProfilePayload): Promise<ManagedDriver> {
  const res = await apiFetch<ApiData<ManagedDriver>>("/drivers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateVerification(id: number, isVerified: boolean): Promise<ManagedDriver> {
  const res = await apiFetch<ApiData<ManagedDriver>>(`/drivers/${id}/verification`, {
    method: "PATCH",
    body: JSON.stringify({ isVerified }),
  });
  return res.data;
}

export async function updateDriverStatus(id: number, status: SettableDriverStatus): Promise<ManagedDriver> {
  const res = await apiFetch<ApiData<ManagedDriver>>(`/drivers/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return res.data;
}

export async function addVehicle(driverId: number, payload: VehiclePayload): Promise<Vehicle> {
  const res = await apiFetch<ApiData<Vehicle>>(`/drivers/${driverId}/vehicles`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateVehicle(
  driverId: number,
  vehicleId: number,
  payload: UpdateVehiclePayload,
): Promise<Vehicle> {
  const res = await apiFetch<ApiData<Vehicle>>(`/drivers/${driverId}/vehicles/${vehicleId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function removeVehicle(driverId: number, vehicleId: number): Promise<{ id: number }> {
  const res = await apiFetch<ApiData<{ id: number }>>(`/drivers/${driverId}/vehicles/${vehicleId}`, {
    method: "DELETE",
  });
  return res.data;
}
