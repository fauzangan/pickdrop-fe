// Mirrors the backend booking-tracking DTO
// (REPOS/backend/src/modules/bookings/bookings.service.ts → toTrackingDTO).
// This is the pollable snapshot the customer tracking page reads. Keep in sync.

import type {
  DriverStatus,
  StatusHistoryItem,
  StatusRef,
  VehicleRef,
} from "./bookings";

export interface TrackingProgress {
  currentStep: number; // 1-based; 0 when nothing has happened yet
  totalSteps: number; // length of the happy-path sequence (PENDING…COMPLETED)
  isTerminal: boolean; // COMPLETED or CANCELLED
  isCancelled: boolean;
}

export interface TrackingDriver {
  id: number;
  name: string;
  status: DriverStatus; // live driver status (AVAILABLE/ON_JOB/OFF_DUTY)
  vehicle: VehicleRef | null;
}

export interface TrackingLocation {
  address: string;
  lat: number | null;
  lng: number | null;
}

export interface BookingTracking {
  bookingId: number;
  bookingCode: string;
  currentStatus: StatusRef;
  progress: TrackingProgress;
  driver: TrackingDriver | null;
  pickup: TrackingLocation;
  dropoff: TrackingLocation;
  completedAt: string | null;
  cancelledAt: string | null;
  updatedAt: string; // cheap change-detection signal for polling
  timeline: StatusHistoryItem[];
}
