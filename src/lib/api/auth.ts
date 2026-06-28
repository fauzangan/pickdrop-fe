import { apiFetch } from "./client";
import { setTokens, clearTokens, getRefreshToken } from "../auth/cookies";
import type { AuthSession, AuthUser } from "@/types/auth";

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export async function login(payload: LoginPayload): Promise<AuthSession> {
  const session = await apiFetch<AuthSession>("/auth/login", {
    method: "POST",
    auth: false,
    body: JSON.stringify(payload),
  });
  setTokens(session.accessToken, session.refreshToken);
  return session;
}

export async function register(payload: RegisterPayload): Promise<AuthSession> {
  const session = await apiFetch<AuthSession>("/auth/register", {
    method: "POST",
    auth: false,
    body: JSON.stringify(payload),
  });
  setTokens(session.accessToken, session.refreshToken);
  return session;
}

export function fetchMe(): Promise<AuthUser> {
  return apiFetch<AuthUser>("/auth/me");
}

export interface UpdateProfilePayload {
  name: string;
  phone?: string;
}

// Self-service profile edit. Returns the refreshed user (top-level, no { data }
// envelope — same as the other /auth endpoints).
export function updateProfile(payload: UpdateProfilePayload): Promise<AuthUser> {
  return apiFetch<AuthUser>("/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export async function changePassword(payload: ChangePasswordPayload): Promise<void> {
  await apiFetch("/auth/password", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function logout(): Promise<void> {
  const refreshToken = getRefreshToken();
  try {
    if (refreshToken) {
      // skipRefresh: a 401 here just means the session is already gone.
      await apiFetch("/auth/logout", {
        method: "POST",
        skipRefresh: true,
        body: JSON.stringify({ refreshToken }),
      });
    }
  } finally {
    clearTokens();
  }
}
