// Mirrors the backend booking & driver DTOs
// (REPOS/backend/src/modules/bookings/bookings.schemas.ts and drivers.schemas.ts).
// Keep in sync with that contract.

import type { PageParams } from "./pagination";
import type { RouteVehicleType } from "./routes";

export type BookingStatusCode =
  | "PENDING"
  | "WAITING_PAYMENT"
  | "PAID"
  | "ASSIGNED"
  | "ON_PICKUP"
  | "ON_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

export type VehicleType = "MOTORCYCLE" | "CAR" | "VAN" | "TRUCK";
export type DriverStatus = "AVAILABLE" | "ON_JOB" | "OFF_DUTY";
export type TripType = "ONE_WAY" | "RETURN";

export interface StatusRef {
  code: string;
  name: string;
}

export interface VehicleRef {
  id: number;
  plateNumber: string;
  type: VehicleType;
}

export interface BookingCustomer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
}

// A named traveller on the booking (Title + Full Name).
export interface Passenger {
  id: number;
  title: string;
  fullName: string;
  sortOrder: number;
}

// The fixed route a booking is for (mirrors the backend booking DTO's `route`).
export interface BookingRoute {
  id: number;
  origin: string;
  destination: string;
  vehicleType: RouteVehicleType;
  vehicleName: string; // e.g. "Maruti Express"
  price: number;
  driver: { id: number; name: string } | null; // crew operating this route
}

export interface Booking {
  id: number;
  bookingCode: string;
  customerId: number;
  customer: BookingCustomer;
  status: StatusRef;
  // The driver assigned to the booking's route (one driver serves many bookings).
  driver: { id: number; name: string } | null;
  vehicle: VehicleRef | null;
  route: BookingRoute | null;
  vehicleType: VehicleType | null; // legacy ride-hailing field; null for route-based
  tripType: TripType;
  returnDate: string | null; // ISO 8601, set when tripType = RETURN
  adultCount: number;
  childCount: number;
  infantCount: number;
  paymentChannel: { id: number; code: string; name: string } | null;
  pickupAddress: string; // snapshot of the route origin
  pickupLat: number | null;
  pickupLng: number | null;
  dropoffAddress: string; // snapshot of the route destination
  dropoffLat: number | null;
  dropoffLng: number | null;
  pickupDate: string; // ISO 8601, departure date
  notes: string | null;
  totalFare: number | null;
  passengers: Passenger[]; // named travellers (empty for pre-feature bookings)
  createdAt: string;
  updatedAt: string;
}

export interface StatusHistoryItem {
  id: number;
  fromStatus: StatusRef | null;
  toStatus: StatusRef;
  changedBy: { id: number; name: string } | null;
  note: string | null;
  createdAt: string;
}

export interface DriverListItem {
  id: number;
  userId: number;
  name: string;
  status: DriverStatus;
  isVerified: boolean;
  hasActiveJob: boolean;
  vehicles: VehicleRef[];
}

export interface BookingFilters extends PageParams {
  status?: BookingStatusCode;
  customer?: string;
  driverId?: number;
  dateFrom?: string; // ISO 8601
  dateTo?: string; // ISO 8601
}
