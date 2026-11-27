"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { toast } from "sonner";
import Logo from "@/components/shared/Logo";
import { apiFetch } from "@/lib/api";
import { dashboardPathFor, normalizeUser, safeNextPath, saveSession } from "@/lib/auth";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default function SignInPage({ searchParams }: { searchParams: SearchParams }) {
  const router = useRouter();
  const resolved = use(searchParams);
  const next = firstValue(resolved.next);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (password.length < 8 || password.length > 128) {
      toast.error("Password must be between 8 and 128 characters");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch<{ token?: string; user?: unknown }>("/auth/login", {
        method: "POST",
        body: { email: cleanEmail, password },
      });

      if (!data?.token || !data?.user) {
        throw new Error("The server didn't return a session. Please try again.");
      }

      const normalized = normalizeUser(data.user);
      saveSession(data.token, data.user, remember);
      toast.success(`Welcome back${normalized?.name ? `, ${normalized.name.split(" ")[0]}` : ""}!`);

      const fallback = dashboardPathFor(normalized?.role);
      router.replace(safeNextPath(next, fallback) ?? fallback);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Sign in failed. Please try again.";
      toast.error(message);
      setSubmitting(false);
    }
  }

  return (
    <main className="ml-hero flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <Logo href="/" tone="light" />
        <Link
          href="/"
          className="text-xs font-bold text-white/80 transition hover:text-white"
        >
          Back to home
        </Link>
      </header>

      <div className="flex flex-1 items-center justify-center px-5 pb-16 sm:px-8">
        <div className="w-full max-w-md">
          <div className="ml-card p-7 sm:p-9">
            <span className="inline-flex rounded-full bg-[var(--ml-accent-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[var(--ml-accent-dark)]">
              Welcome back
            </span>
            <h1 className="mt-5 text-3xl font-black">Sign in to LearnNest</h1>
            <p className="mt-2 text-sm leading-7 text-[var(--ml-muted)]">
              Your courses, applications, and notes are waiting right where you left them.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label htmlFor="email" className="text-xs font-bold uppercase tracking-wide text-[var(--ml-muted)]">
                  Email address
                </label>
                <div className="mt-2 flex items-center gap-3 rounded-2xl border border-[var(--ml-border)] bg-[var(--ml-surface)] px-4 py-3 focus-within:border-[var(--ml-accent)]">
                  <Mail className="size-4 shrink-0 text-[var(--ml-accent)]" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--ml-muted)]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="text-xs font-bold uppercase tracking-wide text-[var(--ml-muted)]">
                  Password
                </label>
                <div className="mt-2 flex items-center gap-3 rounded-2xl border border-[var(--ml-border)] bg-[var(--ml-surface)] px-4 py-3 focus-within:border-[var(--ml-accent)]">
                  <LockKeyhole className="size-4 shrink-0 text-[var(--ml-accent)]" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    minLength={8}
                    maxLength={128}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="At least 8 characters"
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--ml-muted)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="text-[var(--ml-muted)] transition hover:text-[var(--ml-accent)]"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-[var(--ml-muted)]">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  className="size-4 accent-[var(--ml-accent)]"
                />
                Keep me signed in on this device
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="ml-cta w-full px-6 py-3.5 text-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Signing you in..." : "Sign in"}
                {!submitting && <ArrowRight className="size-4" />}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[var(--ml-muted)]">
              New to LearnNest?{" "}
              <Link href="/sign-up" className="font-bold text-[var(--ml-accent)] hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
