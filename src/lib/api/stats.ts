import { apiFetch } from "./client";
import type { DashboardStats } from "@/types/dashboard";

// Backend wraps responses in a { data } envelope.
interface ApiData<T> {
  data: T;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const res = await apiFetch<ApiData<DashboardStats>>("/dashboard/statistics");
  return res.data;
}
