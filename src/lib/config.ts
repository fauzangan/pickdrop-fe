// Base URL of the PickDrop backend REST API. Configurable per environment via
// NEXT_PUBLIC_API_URL; falls back to the local backend (runs on :3000).
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";

// Backend origin (without the /api/v1 prefix) — uploaded media like vehicle photos
// are served from here at /uploads/<file>.
export const MEDIA_BASE_URL = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

// Resolve a stored media path ("/uploads/x.jpg") to an absolute URL. Passes through
// already-absolute URLs and returns null when there's nothing to show.
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${MEDIA_BASE_URL}${path}`;
}

// Midtrans Snap (client side). The client key is public; the Snap script URL
// differs between sandbox and production. Defaults to sandbox.
export const MIDTRANS_CLIENT_KEY = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? "";
export const MIDTRANS_SNAP_URL =
  process.env.NEXT_PUBLIC_MIDTRANS_SNAP_URL ??
  "https://app.sandbox.midtrans.com/snap/snap.js";
