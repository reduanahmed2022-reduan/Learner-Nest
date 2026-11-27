"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";
import Logo from "@/components/shared/Logo";
import { apiFetch } from "@/lib/api";
import { dashboardPathFor, normalizeUser, safeNextPath, saveSession } from "@/lib/auth";
import type { UserRole } from "@/lib/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default function SignUpPage({ searchParams }: { searchParams: SearchParams }) {
  const router = useRouter();
  const resolved = use(searchParams);
  const next = firstValue(resolved.next);
  const requestedRole = firstValue(resolved.role);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>(requestedRole === "instructor" ? "instructor" : "student");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || cleanName.length < 2) {
      toast.error("Please tell us your name");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (password.length < 8 || password.length > 128) {
      toast.error("Password must be between 8 and 128 characters");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Your passwords don't match yet");
      return;
    }

    setSubmitting(true);
    try {
      const registered = await apiFetch<{ token?: string; user?: unknown }>("/auth/register", {
        method: "POST",
        body: { name: cleanName, email: cleanEmail, password, role },
      });

      let token = registered?.token;
      let user = registered?.user;

      // Some deployments return the user only and expect a separate login call.
      if (!token) {
        const loggedIn = await apiFetch<{ token?: string; user?: unknown }>("/auth/login", {
          method: "POST",
          body: { email: cleanEmail, password },
        });
        token = loggedIn?.token;
        user = loggedIn?.user ?? user;
      }

      if (!token || !user) {
        throw new Error("We couldn't create your session. Please sign in instead.");
      }

      const normalized = normalizeUser(user);
      saveSession(token, user, true);
      toast.success(`Welcome to LearnNest${normalized?.name ? `, ${normalized.name.split(" ")[0]}` : ""}!`);

      const fallback = dashboardPathFor(normalized?.role ?? role);
      router.replace(safeNextPath(next, fallback) ?? fallback);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Sign up failed. Please try again.";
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
        <div className="w-full max-w-xl">
          <div className="ml-card p-7 sm:p-9">
            <span className="inline-flex rounded-full bg-[var(--ml-accent-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[var(--ml-accent-dark)]">
              A fresh start
            </span>
            <h1 className="mt-5 text-3xl font-black">Create your LearnNest account</h1>
            <p className="mt-2 text-sm leading-7 text-[var(--ml-muted)]">
              Free to join. Pick how you want to use LearnNest — you can always ask us to change it
              later.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <fieldset>
                <legend className="text-xs font-bold uppercase tracking-wide text-[var(--ml-muted)]">
                  I&apos;m here to
                </legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setRole("student")}
                    aria-pressed={role === "student"}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                      role === "student"
                        ? "border-[var(--ml-accent)] bg-[var(--ml-accent-soft)]"
                        : "border-[var(--ml-border)] hover:border-[var(--ml-accent)]"
                    }`}
                  >
                    <GraduationCap className={`size-5 shrink-0 ${role === "student" ? "text-[var(--ml-accent)]" : "text-[var(--ml-muted)]"}`} />
                    <span>
                      <span className="block text-sm font-extrabold">Learn</span>
                      <span className="block text-xs text-[var(--ml-muted)]">I&apos;m a student</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("instructor")}
                    aria-pressed={role === "instructor"}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                      role === "instructor"
                        ? "border-[var(--ml-accent)] bg-[var(--ml-accent-soft)]"
                        : "border-[var(--ml-border)] hover:border-[var(--ml-accent)]"
                    }`}
                  >
                    <UserRound className={`size-5 shrink-0 ${role === "instructor" ? "text-[var(--ml-accent)]" : "text-[var(--ml-muted)]"}`} />
                    <span>
                      <span className="block text-sm font-extrabold">Teach</span>
                      <span className="block text-xs text-[var(--ml-muted)]">
                        I&apos;m an instructor
                      </span>
                    </span>
                  </button>
                </div>
              </fieldset>

              <div>
                <label htmlFor="name" className="text-xs font-bold uppercase tracking-wide text-[var(--ml-muted)]">
                  Full name
                </label>
                <div className="mt-2 flex items-center gap-3 rounded-2xl border border-[var(--ml-border)] px-4 py-3 focus-within:border-[var(--ml-accent)]">
                  <UserRound className="size-4 shrink-0 text-[var(--ml-accent)]" />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="How should we call you?"
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--ml-muted)]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="text-xs font-bold uppercase tracking-wide text-[var(--ml-muted)]">
                  Email address
                </label>
                <div className="mt-2 flex items-center gap-3 rounded-2xl border border-[var(--ml-border)] px-4 py-3 focus-within:border-[var(--ml-accent)]">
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="password" className="text-xs font-bold uppercase tracking-wide text-[var(--ml-muted)]">
                    Password
                  </label>
                  <div className="mt-2 flex items-center gap-3 rounded-2xl border border-[var(--ml-border)] px-4 py-3 focus-within:border-[var(--ml-accent)]">
                    <LockKeyhole className="size-4 shrink-0 text-[var(--ml-accent)]" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      maxLength={128}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="8–128 characters"
                      className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--ml-muted)]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="confirm-password" className="text-xs font-bold uppercase tracking-wide text-[var(--ml-muted)]">
                    Confirm password
                  </label>
                  <div className="mt-2 flex items-center gap-3 rounded-2xl border border-[var(--ml-border)] px-4 py-3 focus-within:border-[var(--ml-accent)]">
                    <LockKeyhole className="size-4 shrink-0 text-[var(--ml-accent)]" />
                    <input
                      id="confirm-password"
                      name="confirm-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      maxLength={128}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Type it again"
                      className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--ml-muted)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                      className="text-[var(--ml-muted)] transition hover:text-[var(--ml-accent)]"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="ml-cta w-full px-6 py-3.5 text-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Creating your account..." : "Create account"}
                {!submitting && <ArrowRight className="size-4" />}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[var(--ml-muted)]">
              Already have an account?{" "}
              <Link href="/sign-in" className="font-bold text-[var(--ml-accent)] hover:underline">
                Sign in instead
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
