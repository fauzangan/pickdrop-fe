import { apiFetch } from "./client";
import type { Booking, BookingStatusCode } from "@/types/bookings";
import type { Paginated, PageParams } from "@/types/pagination";

// Backend wraps responses in a { data } envelope. A "job" is a full Booking DTO
// scoped to the authenticated driver (driver-facing endpoints under /bookings/driver).
interface ApiData<T> {
  data: T;
}

// The status codes a driver may set (mirrors the backend DriverJobStatusSchema).
export type DriverSettableStatus = Extract<
  BookingStatusCode,
  "ON_PICKUP" | "ON_DELIVERY" | "COMPLETED"
>;

// Optional group mirrors the Ditugaskan/Aktif/Riwayat tab split so each paginates
// independently.
export interface MyJobsParams extends PageParams {
  group?: "assigned" | "active" | "history";
}

export async function listMyJobs(params: MyJobsParams = {}): Promise<Paginated<Booking>> {
  const search = new URLSearchParams();
  if (params.group) search.set("group", params.group);
  if (params.page) search.set("page", String(params.page));
  if (params.pageSize) search.set("pageSize", String(params.pageSize));
  const qs = search.toString();
  return apiFetch<Paginated<Booking>>(`/bookings/driver/jobs${qs ? `?${qs}` : ""}`);
}

export async function getMyJob(id: number): Promise<Booking> {
  const res = await apiFetch<ApiData<Booking>>(`/bookings/driver/jobs/${id}`);
  return res.data;
}

export async function updateMyJobStatus(
  id: number,
  payload: { status: DriverSettableStatus; note?: string },
): Promise<Booking> {
  const res = await apiFetch<ApiData<Booking>>(`/bookings/driver/jobs/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}
