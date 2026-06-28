// Mirrors the backend role-management DTOs
// (REPOS/backend/src/modules/roles/roles.schemas.ts). Keep in sync.

export interface ManagedRole {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
  isSystem: boolean; // one of the 4 built-in roles (Admin/Staff/Customer/Driver)
  userCount: number;
  permissions: string[]; // granted permission codes
}

export interface PermissionItem {
  id: number;
  code: string;
  description: string | null;
}

export interface CreateRolePayload {
  name: string;
  description?: string;
  permissionCodes: string[];
}

export interface UpdateRolePayload {
  name?: string;
  description?: string;
  permissionCodes?: string[];
}
