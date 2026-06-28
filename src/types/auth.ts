// Mirrors the backend auth DTO (REPOS/backend/src/modules/auth/auth.schemas.ts).
// Keep these in sync with that contract.

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  permissions: string[];
  status: string;
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresIn: number; // access-token lifetime, in seconds
}
