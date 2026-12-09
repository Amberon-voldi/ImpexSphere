import Constants from "expo-constants";

/** The live website. Release builds always talk to it unless EXPO_PUBLIC_API_URL says otherwise. */
export const PRODUCTION_URL = "https://impexsphere.com";

/**
 * Where the website (and its /api/m JSON API) lives. EXPO_PUBLIC_API_URL wins.
 * Otherwise, in development (Expo Go, dev builds) it's the Next.js dev server on the
 * machine running Metro, and in release builds it's the live site, never a local address.
 */
function baseUrl() {
  const env = process.env.EXPO_PUBLIC_API_URL;
  if (env) return env.replace(/\/$/, "");
  if (!__DEV__) return PRODUCTION_URL;
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return `http://${host ?? "localhost"}:3000`;
}

export const API_URL = baseUrl();

let token: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setToken(t: string | null) {
  token = t;
}
export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export async function api<T = unknown>(path: string, opts: { method?: Method; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: opts.method ?? (opts.body ? "POST" : "GET"),
      headers: {
        Accept: "application/json",
        ...(opts.body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError("Can't reach ImpexSphere. Check your connection and try again.", 0);
  }
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // Non-JSON error page.
  }
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized?.();
    const msg = (data as { error?: string } | null)?.error ?? `Request failed (${res.status}).`;
    throw new ApiError(msg, res.status);
  }
  return data as T;
}

export const webUrl = (path: string) => `${API_URL}${path}`;
