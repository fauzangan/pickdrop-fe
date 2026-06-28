import { API_BASE_URL } from "../config";
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clearTokens,
} from "../auth/cookies";

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(status: number, message: string, errors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

interface RequestOptions extends Omit<RequestInit, "headers"> {
  headers?: Record<string, string>;
  auth?: boolean; // attach the Bearer token (default true)
  skipRefresh?: boolean; // don't attempt a token refresh on 401 (default false)
}

function buildRequest(
  path: string,
  options: RequestOptions,
  token?: string,
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  // For multipart uploads let the browser set Content-Type (with the boundary).
  if (options.body instanceof FormData) delete headers["Content-Type"];
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${API_BASE_URL}${path}`, { ...options, headers });
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

// Single in-flight refresh shared across concurrent 401s, so we rotate the refresh
// token exactly once instead of racing multiple rotations into revocation.
let refreshPromise: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await buildRequest("/auth/refresh", {
          method: "POST",
          auth: false,
          body: JSON.stringify({ refreshToken }),
        });
        if (!response.ok) {
          clearTokens();
          return false;
        }
        const data = (await response.json()) as {
          accessToken: string;
          refreshToken: string;
        };
        setTokens(data.accessToken, data.refreshToken);
        return true;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { auth = true, skipRefresh = false, ...init } = options;

  let token = auth ? getAccessToken() : undefined;
  let response = await buildRequest(path, init, token);

  if (response.status === 401 && auth && !skipRefresh) {
    const refreshed = await refreshSession();
    if (refreshed) {
      token = getAccessToken();
      response = await buildRequest(path, init, token);
    }
  }

  const body = await parseBody(response);

  if (!response.ok) {
    if (response.status === 401) clearTokens();
    const payload = (body ?? {}) as { message?: string; errors?: Record<string, string[]> };
    throw new ApiError(
      response.status,
      payload.message ?? "Request failed",
      payload.errors,
    );
  }

  return body as T;
}

// Like apiFetch, but returns the raw response body as a Blob (for binary downloads
// such as the invoice PDF). Same Bearer + single-flight 401-refresh behaviour.
export async function apiFetchBlob(
  path: string,
  options: RequestOptions = {},
): Promise<Blob> {
  const { auth = true, skipRefresh = false, ...init } = options;

  let token = auth ? getAccessToken() : undefined;
  let response = await buildRequest(path, init, token);

  if (response.status === 401 && auth && !skipRefresh) {
    const refreshed = await refreshSession();
    if (refreshed) {
      token = getAccessToken();
      response = await buildRequest(path, init, token);
    }
  }

  if (!response.ok) {
    if (response.status === 401) clearTokens();
    const body = await parseBody(response);
    const payload = (body ?? {}) as { message?: string };
    throw new ApiError(response.status, payload.message ?? "Request failed");
  }

  return response.blob();
}
