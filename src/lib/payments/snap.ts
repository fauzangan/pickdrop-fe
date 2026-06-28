import { MIDTRANS_CLIENT_KEY, MIDTRANS_SNAP_URL } from "@/lib/config";

// Thin wrapper around Midtrans Snap.js. The script is injected once on demand
// (not in the app shell) so payment code only loads when a customer pays.

interface SnapResult {
  order_id?: string;
  transaction_status?: string;
  [key: string]: unknown;
}

export interface SnapCallbacks {
  onSuccess?: (result: SnapResult) => void;
  onPending?: (result: SnapResult) => void;
  onError?: (result: SnapResult) => void;
  onClose?: () => void;
}

interface SnapGlobal {
  pay: (token: string, callbacks?: SnapCallbacks) => void;
}

declare global {
  interface Window {
    snap?: SnapGlobal;
  }
}

let loader: Promise<SnapGlobal> | null = null;

/** Injects Snap.js once and resolves with `window.snap` when ready. */
export function loadSnap(): Promise<SnapGlobal> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Snap is only available in the browser"));
  }
  if (window.snap) return Promise.resolve(window.snap);
  if (loader) return loader;

  loader = new Promise<SnapGlobal>((resolve, reject) => {
    if (!MIDTRANS_CLIENT_KEY) {
      reject(new Error("Midtrans client key is not configured"));
      return;
    }
    const script = document.createElement("script");
    script.src = MIDTRANS_SNAP_URL;
    script.setAttribute("data-client-key", MIDTRANS_CLIENT_KEY);
    script.async = true;
    script.onload = () => {
      if (window.snap) resolve(window.snap);
      else reject(new Error("Snap failed to initialise"));
    };
    script.onerror = () => {
      loader = null; // allow a retry
      reject(new Error("Failed to load the payment script"));
    };
    document.body.appendChild(script);
  });

  return loader;
}

/** Opens the Snap payment popup for a transaction token. */
export async function openSnap(token: string, callbacks?: SnapCallbacks): Promise<void> {
  const snap = await loadSnap();
  snap.pay(token, callbacks);
}
