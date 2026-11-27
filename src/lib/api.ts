import { clearSession, getToken, normalizeUser, updateStoredUser } from "./auth";
import type { AuthUser } from "./types";

const DEFAULT_API_URL =
  process.env.NODE_ENV === "production"
    ? "https://learner-nest-server.vercel.app/api"
    : "http://localhost:5000/api";
const configuredUrl = process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL;
export const API_URL = configuredUrl.replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status = 0, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export type ApiFetchOptions = Omit<RequestInit, "body"> & {
  /** JSON-serializable data, or FormData for uploads. */
  body?: unknown;
  /** Attach the stored Bearer token when available. */
  auth?: boolean;
};

function friendlyStatusMessage(status: number): string {
  switch (status) {
    case 400:
      return "That request wasn't quite right. Please check and try again.";
    case 401:
      return "Your session has expired. Please sign in again.";
    case 403:
      return "You don't have permission to do that.";
    case 404:
      return "We couldn't find what you were looking for.";
    case 409:
      return "That conflicts with something that already exists.";
    case 429:
      return "Too many requests. Give it a moment and try again.";
    case 500:
      return "Something went wrong on our end. Please try again.";
    case 503:
      return "LearnNest is taking a short breather. Please try again in a moment.";
    case 504:
      return "The server took too long to respond. Please try again shortly.";
    default:
      return "Something went wrong. Please try again.";
  }
}

function extractMessage(payload: unknown): string | undefined {
  if (typeof payload === "string" && payload.trim()) return payload.trim();
  if (!payload || typeof payload !== "object") return undefined;
  const record = payload as Record<string, unknown>;
  for (const key of ["message", "error", "msg", "detail"]) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (value && typeof value === "object") {
      const nested = extractMessage(value);
      if (nested) return nested;
    }
  }
  return undefined;
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text().catch(() => "");
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const serverMessage = extractMessage(payload);
    const message = serverMessage ?? friendlyStatusMessage(response.status);
    throw new ApiError(message, response.status, payload);
  }

  return (payload ?? {}) as T;
}

/* A 401 can hit several requests at once. Revalidate once, share the result. */
let revalidationInFlight: Promise<AuthUser | null> | null = null;

function revalidateSession(): Promise<AuthUser | null> {
  if (revalidationInFlight) return revalidationInFlight;

  const task = (async (): Promise<AuthUser | null> => {
    const token = getToken();
    if (!token) {
      clearSession();
      return null;
    }
    try {
      const response = await fetch(buildUrl("/auth/me"), {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!response.ok) {
        clearSession();
        return null;
      }
      const payload = await response.json().catch(() => null);
      const root =
        payload && typeof payload === "object"
          ? (payload as Record<string, unknown>)
          : ({} as Record<string, unknown>);
      const candidate = root.user ?? root.data ?? payload;
      const user = normalizeUser(candidate);
      if (!user) {
        clearSession();
        return null;
      }
      updateStoredUser(user);
      return user;
    } catch {
      clearSession();
      return null;
    }
  })();

  revalidationInFlight = task;
  void task.then(() => {
    if (revalidationInFlight === task) revalidationInFlight = null;
  });
  return task;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { body, auth = false, headers, ...init } = options;
  const url = buildUrl(path);
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  const requestHeaders = new Headers(headers);
  if (body !== undefined && !isForm && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (auth && typeof window !== "undefined") {
    const token = getToken();
    if (token) requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  const serializedBody =
    body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body);

  const send = (requestHeadersForSend: Headers) =>
    fetch(url, { ...init, headers: requestHeadersForSend, body: serializedBody });

  let response = await send(requestHeaders);

  if (response.status === 401 && auth && typeof window !== "undefined") {
    const refreshedUser = await revalidateSession();
    if (refreshedUser) {
      const retryHeaders = new Headers(requestHeaders);
      const token = getToken();
      if (token) retryHeaders.set("Authorization", `Bearer ${token}`);
      response = await send(retryHeaders);
    } else {
      throw new ApiError(friendlyStatusMessage(401), 401);
    }
  }

  return parseResponse<T>(response);
}

/** Uploads a single image and returns its public URL. */
export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);
  const result = await apiFetch<{ imageUrl?: string; url?: string; image?: string }>(
    "/upload/image",
    { method: "POST", body: formData, auth: true },
  );
  const imageUrl = result.imageUrl ?? result.url ?? result.image;
  if (!imageUrl) {
    throw new ApiError("The image was uploaded, but no URL was returned.", 200);
  }
  return imageUrl;
}
