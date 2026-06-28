import { apiFetch } from "./client";
import type {
  Booking,
  BookingFilters,
  BookingStatusCode,
  StatusHistoryItem,
} from "@/types/bookings";
import type { BookingTracking } from "@/types/tracking";
import type { AuthUser } from "@/types/auth";
import type { Paginated, PageParams } from "@/types/pagination";

// Backend wraps collection/resource responses in a { data } envelope.
interface ApiData<T> {
  data: T;
}

// A named traveller sent on a create request (Title + Full Name).
export interface PassengerInput {
  title: string;
  fullName: string;
}

// Customer-facing create. customerId is taken from the token by the backend.
// Route-based ticketing: pick a route + departure date + one-way/return + passengers.
export interface CreateBookingPayload {
  routeId: number; // the fixed route being booked
  pickupDate: string; // ISO 8601 departure, must be in the future
  tripType: "ONE_WAY" | "RETURN";
  returnDate?: string; // ISO 8601, required when tripType = RETURN
  adultCount: number;
  childCount: number;
  infantCount: number;
  paymentChannelId?: number;
  notes?: string;
  passengers: PassengerInput[];
}

export async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  const res = await apiFetch<ApiData<Booking>>("/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}

// Contact details captured at guest checkout (the logged-out booker).
export interface GuestContact {
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  address: string;
  nationality: string;
}

export interface CreateGuestBookingPayload extends CreateBookingPayload {
  contact: GuestContact;
}

// What the public guest endpoint returns: the booking + a short-lived access token
// (so the guest can pay/track via the authed endpoints) + the provisioned user.
export interface GuestBookingResult {
  booking: Booking;
  accessToken: string;
  user: AuthUser;
}

// Public guest checkout — no auth (auth:false skips the Bearer attach).
export async function createGuestBooking(
  payload: CreateGuestBookingPayload,
): Promise<GuestBookingResult> {
  const res = await apiFetch<ApiData<GuestBookingResult>>("/bookings/guest", {
    method: "POST",
    auth: false,
    body: JSON.stringify(payload),
  });
  return res.data;
}

// ─── Customer-facing reads (scoped to the authenticated customer by the token) ──

// The caller's own bookings, newest first. Optional scope mirrors the Active/History
// tab split so each tab paginates independently.
export interface MyBookingsParams extends PageParams {
  scope?: "active" | "history";
}

export async function listMyBookings(params: MyBookingsParams = {}): Promise<Paginated<Booking>> {
  const search = new URLSearchParams();
  if (params.scope) search.set("scope", params.scope);
  if (params.page) search.set("page", String(params.page));
  if (params.pageSize) search.set("pageSize", String(params.pageSize));
  const qs = search.toString();
  return apiFetch<Paginated<Booking>>(`/bookings${qs ? `?${qs}` : ""}`);
}

// One of the caller's own bookings (404 if not owned). Static trip detail.
export async function getBooking(id: number): Promise<Booking> {
  const res = await apiFetch<ApiData<Booking>>(`/bookings/${id}`);
  return res.data;
}

// Tracking snapshot: progress + live driver status + timeline. Polled by the
// tracking page; carries `updatedAt` for cheap change-detection.
export async function getBookingTracking(id: number): Promise<BookingTracking> {
  const res = await apiFetch<ApiData<BookingTracking>>(`/bookings/${id}/tracking`);
  return res.data;
}

function toQuery(filters: BookingFilters): string {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.customer) params.set("customer", filters.customer);
  if (filters.driverId !== undefined) params.set("driverId", String(filters.driverId));
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("pageSize", String(filters.pageSize));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export async function listManagedBookings(
  filters: BookingFilters = {},
): Promise<Paginated<Booking>> {
  return apiFetch<Paginated<Booking>>(`/bookings/manage${toQuery(filters)}`);
}

export async function getManagedBooking(id: number): Promise<Booking> {
  const res = await apiFetch<ApiData<Booking>>(`/bookings/manage/${id}`);
  return res.data;
}

// Partial edit — send only the fields that changed. totalFare is recomputed by the
// backend when the passenger mix or trip type changes.
export interface UpdateBookingPayload {
  pickupDate?: string; // ISO 8601 departure, must be in the future
  tripType?: "ONE_WAY" | "RETURN";
  returnDate?: string | null; // ISO 8601, null clears it
  adultCount?: number;
  childCount?: number;
  infantCount?: number;
  notes?: string;
  paymentChannelId?: number;
}

export async function updateBookingFields(
  id: number,
  payload: UpdateBookingPayload,
): Promise<Booking> {
  const res = await apiFetch<ApiData<Booking>>(`/bookings/manage/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateBookingStatus(
  id: number,
  payload: { status: BookingStatusCode; note?: string },
): Promise<Booking> {
  const res = await apiFetch<ApiData<Booking>>(`/bookings/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function getBookingStatusHistory(id: number): Promise<StatusHistoryItem[]> {
  const res = await apiFetch<ApiData<StatusHistoryItem[]>>(`/bookings/${id}/status-history`);
  return res.data;
}
