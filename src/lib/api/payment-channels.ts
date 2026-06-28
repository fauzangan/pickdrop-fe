import { apiFetch } from "./client";
import type { PaymentChannel } from "@/types/payments";

interface ApiData<T> {
  data: T;
}

// Public reference data (channel names) — `auth: false` so the logged-out guest
// checkout can load it too. The backend route requires no authentication.
export async function listPaymentChannels(): Promise<PaymentChannel[]> {
  const res = await apiFetch<ApiData<PaymentChannel[]>>("/payment-channels", { auth: false });
  return res.data;
}
