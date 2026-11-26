import type { AuthUser, Plan, UserRole } from "./types";

export const TOKEN_KEY = "learnnest_token";
export const USER_KEY = "learnnest_user";
export const AUTH_CHANGE_EVENT = "learnnest:auth-change";
export const PROFILE_UPDATED_EVENT = "learnnest:profile-updated";

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

function notifyAuthChange(): void {
  if (!canUseStorage()) return;
  try {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  } catch {
    /* older browsers / non-DOM environments */
  }
}

/** Normalizes the many shapes the API uses for a user into one AuthUser. */
export function normalizeUser(raw: unknown): AuthUser | null {
  if (!raw || typeof raw !== "object") return null;
  const source = raw as Record<string, unknown>;
  const nested =
    source.user && typeof source.user === "object"
      ? (source.user as Record<string, unknown>)
      : source;

  const idValue = nested.id ?? nested._id;
  const emailValue = nested.email;
  if (idValue == null || typeof emailValue !== "string" || !emailValue.trim()) {
    return null;
  }

  const roleValue = String(nested.role ?? "student").toLowerCase();
  const role: UserRole =
    roleValue === "instructor" || roleValue === "admin" ? roleValue : "student";

  const planValue = String(nested.plan ?? "free").toLowerCase();
  const plan: Plan = planValue === "pro" ? "pro" : "free";

  const imageValue = nested.image ?? nested.profileImage ?? nested.avatar ?? nested.photo;
  const phoneValue = nested.phone ?? nested.mobile;
  const bioValue = nested.bio ?? nested.description;

  return {
    id: String(idValue),
    name:
      typeof nested.name === "string" && nested.name.trim()
        ? nested.name.trim()
        : emailValue.split("@")[0],
    email: emailValue.trim(),
    role,
    plan,
    image: typeof imageValue === "string" && imageValue.trim() ? imageValue.trim() : undefined,
    phone: typeof phoneValue === "string" && phoneValue.trim() ? phoneValue.trim() : undefined,
    bio: typeof bioValue === "string" && bioValue.trim() ? bioValue.trim() : undefined,
  };
}

/** Token from localStorage first, then sessionStorage. */
export function getToken(): string | null {
  if (!canUseStorage()) return null;
  try {
    return (
      window.localStorage.getItem(TOKEN_KEY) || window.sessionStorage.getItem(TOKEN_KEY) || null
    );
  } catch {
    return null;
  }
}

function readUserFrom(storage: Storage): AuthUser | null {
  try {
    const raw = storage.getItem(USER_KEY);
    if (!raw) return null;
    return normalizeUser(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function getStoredUser(): AuthUser | null {
  if (!canUseStorage()) return null;
  try {
    return readUserFrom(window.localStorage) || readUserFrom(window.sessionStorage);
  } catch {
    return null;
  }
}

/** Persists a session. remember=false keeps it only for the browser session. */
export function saveSession(token: string, user: unknown, remember = true): void {
  const normalized = normalizeUser(user);
  if (!token || !normalized || !canUseStorage()) return;
  try {
    if (remember) {
      window.localStorage.setItem(TOKEN_KEY, token);
      window.localStorage.setItem(USER_KEY, JSON.stringify(normalized));
      window.sessionStorage.removeItem(TOKEN_KEY);
      window.sessionStorage.removeItem(USER_KEY);
    } else {
      window.sessionStorage.setItem(TOKEN_KEY, token);
      window.sessionStorage.setItem(USER_KEY, JSON.stringify(normalized));
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
    }
  } catch {
    /* storage can be disabled; in-memory hooks still work */
  }
  notifyAuthChange();
}

/** Updates only the stored user (keeps whichever storage holds the session). */
export function updateStoredUser(user: unknown): AuthUser | null {
  const normalized = normalizeUser(user);
  if (!normalized || !canUseStorage()) return null;
  try {
    if (window.localStorage.getItem(TOKEN_KEY)) {
      window.localStorage.setItem(USER_KEY, JSON.stringify(normalized));
    } else if (window.sessionStorage.getItem(TOKEN_KEY)) {
      window.sessionStorage.setItem(USER_KEY, JSON.stringify(normalized));
    }
  } catch {
    /* ignore */
  }
  notifyAuthChange();
  return normalized;
}

export function clearSession(): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.removeItem(USER_KEY);
  } catch {
    /* ignore */
  }
  notifyAuthChange();
}

/** Only allow same-site relative paths in `?next=` style redirects. */
export function safeNextPath(value: unknown, fallback: string | null = null): string | null {
  if (typeof value !== "string" || !value.trim()) return fallback;
  let candidate = value.trim();
  try {
    candidate = decodeURIComponent(candidate);
  } catch {
    return fallback;
  }
  if (!candidate.startsWith("/") || candidate.startsWith("//")) return fallback;
  if (/[\\\x00-\x1f]/.test(candidate) || candidate.includes("://")) return fallback;
  return candidate;
}

export function dashboardPathFor(role: UserRole | string | undefined | null): string {
  if (role === "instructor") return "/dashboard/instructor";
  if (role === "admin") return "/dashboard/admin";
  return "/dashboard/student";
}
