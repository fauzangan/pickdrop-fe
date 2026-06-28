import { apiFetch } from "./client";
import type { CreateUserPayload, ManagedUser, UserFilters, UserStatus } from "@/types/users";
import type { Paginated } from "@/types/pagination";

// Backend wraps collection/resource responses in a { data } envelope.
interface ApiData<T> {
  data: T;
}

function toQuery(filters: UserFilters): string {
  const params = new URLSearchParams();
  if (filters.role) params.set("role", filters.role);
  if (filters.status) params.set("status", filters.status);
  if (filters.search) params.set("search", filters.search);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("pageSize", String(filters.pageSize));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export async function listUsers(filters: UserFilters = {}): Promise<Paginated<ManagedUser>> {
  return apiFetch<Paginated<ManagedUser>>(`/users${toQuery(filters)}`);
}

export async function createUser(payload: CreateUserPayload): Promise<ManagedUser> {
  const res = await apiFetch<ApiData<ManagedUser>>("/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateUserStatus(id: number, status: UserStatus): Promise<ManagedUser> {
  const res = await apiFetch<ApiData<ManagedUser>>(`/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return res.data;
}

export async function updateUserRole(id: number, roleId: number): Promise<ManagedUser> {
  const res = await apiFetch<ApiData<ManagedUser>>(`/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ roleId }),
  });
  return res.data;
}

export async function resetUserPassword(id: number, password: string): Promise<ManagedUser> {
  const res = await apiFetch<ApiData<ManagedUser>>(`/users/${id}/password`, {
    method: "PATCH",
    body: JSON.stringify({ password }),
  });
  return res.data;
}
