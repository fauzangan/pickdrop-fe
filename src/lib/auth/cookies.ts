// JWT tokens live in cookies (not httpOnly) so that:
//   1. proxy.ts can do optimistic route protection on the server, and
//   2. the client API layer can attach the Bearer header.
// NOTE: non-httpOnly means XSS-readable — same exposure as localStorage. Hardening
// to httpOnly (via a Next route handler that proxies login) is a later milestone.

export const ACCESS_TOKEN_COOKIE = "pd_access_token";
export const REFRESH_TOKEN_COOKIE = "pd_refresh_token";

// The cookie is just a transport/presence container; real expiry is enforced by
// the JWT itself server-side (client refreshes on 401). 30 days keeps the session
// alive across reloads without prematurely logging the user out.
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}

function writeCookie(name: string, value: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax`;
}

function deleteCookie(name: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export const getAccessToken = () => readCookie(ACCESS_TOKEN_COOKIE);
export const getRefreshToken = () => readCookie(REFRESH_TOKEN_COOKIE);

export function setTokens(accessToken: string, refreshToken: string): void {
  writeCookie(ACCESS_TOKEN_COOKIE, accessToken);
  writeCookie(REFRESH_TOKEN_COOKIE, refreshToken);
}

export function clearTokens(): void {
  deleteCookie(ACCESS_TOKEN_COOKIE);
  deleteCookie(REFRESH_TOKEN_COOKIE);
}
