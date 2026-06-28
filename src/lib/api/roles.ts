import { apiFetch } from "./client";
import type { RoleOption } from "@/types/users";
import type {
  ManagedRole,
  PermissionItem,
  CreateRolePayload,
  UpdateRolePayload,
} from "@/types/roles";
import type { Paginated, PageParams } from "@/types/pagination";

interface ApiData<T> {
  data: T;
}

// GET /roles is paginated. The user-management dropdowns need the full list (not a
// single page) and only the lean id + name shape — so request a large page and map
// it down. A newly-created custom role still appears there automatically.
export async function listRoles(): Promise<RoleOption[]> {
  const res = await apiFetch<Paginated<ManagedRole>>("/roles?pageSize=100");
  return res.data.map((r) => ({ id: r.id, name: r.name }));
}

export async function listManagedRoles(params: PageParams = {}): Promise<Paginated<ManagedRole>> {
  const search = new URLSearchParams();
  if (params.page) search.set("page", String(params.page));
  if (params.pageSize) search.set("pageSize", String(params.pageSize));
  const qs = search.toString();
  return apiFetch<Paginated<ManagedRole>>(`/roles${qs ? `?${qs}` : ""}`);
}

export async function getRole(id: number): Promise<ManagedRole> {
  const res = await apiFetch<ApiData<ManagedRole>>(`/roles/${id}`);
  return res.data;
}

export async function listPermissions(): Promise<PermissionItem[]> {
  const res = await apiFetch<ApiData<PermissionItem[]>>("/roles/permissions");
  return res.data;
}

export async function createRole(payload: CreateRolePayload): Promise<ManagedRole> {
  const res = await apiFetch<ApiData<ManagedRole>>("/roles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateRole(id: number, payload: UpdateRolePayload): Promise<ManagedRole> {
  const res = await apiFetch<ApiData<ManagedRole>>(`/roles/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteRole(id: number): Promise<void> {
  await apiFetch<null>(`/roles/${id}`, { method: "DELETE" });
}
