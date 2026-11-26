import { createAuthClient } from "better-auth/react";
import { API_URL } from "./api";

/** Better Auth lives under the same API origin at /better-auth. */
export const authClient = createAuthClient({
  baseURL: `${API_URL}/better-auth`,
});

const envFlag =
  typeof process !== "undefined" && process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";

/** Cheap, synchronous best guess — useful for hiding the button early. */
export function isGoogleAuthConfigured(): boolean {
  return envFlag;
}

let googleStatusPromise: Promise<boolean> | null = null;

/**
 * Asks the API whether Google sign-in is available. Falls back to the public
 * env flag, and never throws — auth UI should stay usable offline.
 */
export function getGoogleAuthStatus(): Promise<boolean> {
  if (envFlag) return Promise.resolve(true);
  if (!googleStatusPromise) {
    googleStatusPromise = (async () => {
      try {
        const response = await fetch(`${API_URL}/auth/google-status`, {
          cache: "no-store",
        });
        if (!response.ok) return false;
        const payload = (await response.json()) as {
          enabled?: boolean;
          configured?: boolean;
          available?: boolean;
        };
        return Boolean(payload.enabled ?? payload.configured ?? payload.available);
      } catch {
        return false;
      }
    })();
  }
  return googleStatusPromise;
}

export async function signInWithGoogle(callbackURL = "/dashboard/student") {
  return authClient.signIn.social({ provider: "google", callbackURL });
}
