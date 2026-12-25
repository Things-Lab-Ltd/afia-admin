import { API_URL } from "./config";

export class ApiError extends Error {
  constructor(public status: number, message: string, public errors?: string[], public code?: string) {
    super(message);
  }
}

export interface Session {
  accessToken: string;
  user: AdminUser;
}
export interface AdminUser {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  role: string;
}

let accessToken: string | null = null;
let refreshing: Promise<Session | null> | null = null;
const endedListeners = new Set<() => void>();

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};
export const onSessionEnded = (listener: () => void) => {
  endedListeners.add(listener);
  return () => {
    endedListeners.delete(listener);
  };
};

// The refresh cookie (httpOnly, set by the API) gives a new short-lived access token.
export const refreshAccessToken = () => {
  refreshing ??= fetch(`${API_URL}/api/auth/refresh`, { method: "POST", credentials: "include" })
    .then(async (res) => {
      if (res.status === 401 && accessToken) {
        accessToken = null;
        endedListeners.forEach((l) => l());
      }
      if (!res.ok) return null;
      const data: Session = await res.json();
      accessToken = data.accessToken;
      return data;
    })
    .catch(() => null)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

// `auth` is accepted for code shared with the main app; every call here is signed in anyway.
type Options = Omit<RequestInit, "body"> & { body?: unknown; auth?: boolean };

// Every call carries the admin's token; the API checks the admin role on each one.
export async function api<T>(path: string, { body, headers, auth: _auth, ...init }: Options = {}): Promise<T> {
  void _auth;
  const send = () =>
    fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  let res = await send();
  if (res.status === 401 && (await refreshAccessToken())) res = await send();
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.message ?? "Something went wrong. Try again.", data.errors, data.code);
  return data as T;
}

export const errorMessage = (err: unknown) => {
  if (err instanceof ApiError) return err.errors?.length ? err.errors.join(" ") : err.message;
  return "Network error. Check your connection and try again.";
};
