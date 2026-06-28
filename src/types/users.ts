// Mirrors the backend user-management DTOs
// (REPOS/backend/src/modules/users/users.schemas.ts). Keep in sync.

import type { PageParams } from "./pagination";

export type UserStatus = "ACTIVE" | "SUSPENDED" | "INACTIVE";

export interface RoleOption {
  id: number;
  name: string;
}

export interface ManagedUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: RoleOption;
  status: UserStatus;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface UserFilters extends PageParams {
  role?: string; // role name
  status?: UserStatus;
  search?: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  roleId: number;
}
