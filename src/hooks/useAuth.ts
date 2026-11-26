"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch, API_URL } from "../lib/api";
import {
  AUTH_CHANGE_EVENT,
  PROFILE_UPDATED_EVENT,
  clearSession,
  getStoredUser,
  getToken,
  normalizeUser,
  updateStoredUser,
} from "../lib/auth";
import type { AuthUser } from "../lib/types";

/** One /auth/me request per token, shared by every useAuth() consumer. */
const profileRequests = new Map<string, Promise<AuthUser>>();

function requestProfile(token: string): Promise<AuthUser> {
  const existing = profileRequests.get(token);
  if (existing) return existing;

  const task = (async (): Promise<AuthUser> => {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (response.status === 401) {
      clearSession();
      throw new Error("Session expired");
    }
    if (!response.ok) throw new Error("Could not load profile");

    const payload = await response.json().catch(() => null);
    const root =
      payload && typeof payload === "object"
        ? (payload as Record<string, unknown>)
        : ({} as Record<string, unknown>);
    const user = normalizeUser(root.user ?? root.data ?? payload);
    if (!user) throw new Error("Invalid profile");

    updateStoredUser(user);
    return user;
  })();

  profileRequests.set(token, task);
  void task.catch(() => {
    if (profileRequests.get(token) === task) profileRequests.delete(token);
  });
  return task;
}

export function useAuth() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const generation = useRef(0);

  useEffect(() => {
    let active = true;
    const schedule = (update: () => void) => {
      Promise.resolve().then(() => {
        if (active) update();
      });
    };

    const hydrate = () => {
      const currentGeneration = ++generation.current;
      const currentToken = getToken();
      const storedUser = getStoredUser();

      schedule(() => {
        if (generation.current !== currentGeneration) return;
        setToken(currentToken);
        setUser(storedUser);
        setReady(true);
      });

      if (!currentToken) return;

      requestProfile(currentToken)
        .then((profile) => {
          if (!active || generation.current !== currentGeneration) return;
          if (getToken() !== currentToken) return;
          schedule(() => {
            setToken(currentToken);
            setUser(profile);
            setReady(true);
          });
        })
        .catch(() => {
          if (!active || generation.current !== currentGeneration) return;
          schedule(() => {
            setReady(true);
            if (getToken() === currentToken) setUser(getStoredUser());
          });
        });
    };

    hydrate();

    const onAuthChange = () => hydrate();
    const onProfileUpdated = () => {
      const currentToken = getToken();
      if (currentToken) profileRequests.delete(currentToken);
      hydrate();
    };
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === null ||
        event.key === "learnnest_token" ||
        event.key === "learnnest_user"
      ) {
        hydrate();
      }
    };

    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange);
    window.addEventListener(PROFILE_UPDATED_EVENT, onProfileUpdated);
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange);
      window.removeEventListener(PROFILE_UPDATED_EVENT, onProfileUpdated);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  /** Force a fresh /auth/me (e.g. after the profile page saves changes). */
  const refresh = useCallback(async (): Promise<AuthUser | null> => {
    const currentToken = getToken();
    if (!currentToken) {
      setToken(null);
      setUser(null);
      return null;
    }
    profileRequests.delete(currentToken);
    try {
      const profile = await requestProfile(currentToken);
      setToken(currentToken);
      setUser(profile);
      return profile;
    } catch {
      return getStoredUser();
    }
  }, []);

  /** Best-effort server logout; local session always goes away. */
  const logout = useCallback(async (): Promise<void> => {
    const currentToken = getToken();
    if (currentToken) {
      try {
        await apiFetch("/auth/logout", { method: "POST", auth: true });
      } catch {
        /* signing out locally is still a success */
      }
    }
    if (currentToken) profileRequests.delete(currentToken);
    clearSession();
    setToken(null);
    setUser(null);
  }, []);

  return {
    user,
    token,
    ready,
    logout,
    // Alias for dashboard components that use the signOut naming.
    signOut: logout,
    refresh,
    isAuthenticated: Boolean(token && user),
    isStudent: user?.role === "student",
    isInstructor: user?.role === "instructor",
    isAdmin: user?.role === "admin",
  };
}

export type UseAuthReturn = ReturnType<typeof useAuth>;
