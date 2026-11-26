"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../hooks/useAuth";
import {
  PUBLIC_NAV,
  SIGN_IN_PATH,
  SIGN_UP_PATH,
  UPDATE_PROFILE_PATH,
} from "../../lib/constants";
import { dashboardPathFor } from "../../lib/auth";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const roleStyles: Record<string, string> = {
  student: "bg-[#e8f5ee] text-[#18704a] dark:bg-[#1d3a31] dark:text-[#9fe3c2]",
  instructor: "bg-[#fff0ea] text-[#c4492b] dark:bg-[#432a2a] dark:text-[#ffb59f]",
  admin: "bg-[#e9ecfb] text-[#1f2a5a] dark:bg-[#2c3358] dark:text-[#c4ccff]",
};

function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Navbar() {
  const pathname = usePathname();
  const { user, ready, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.resolve().then(() => {
      setMenuOpen(false);
      setUserOpen(false);
    });
  }, [pathname]);

  useEffect(() => {
    if (!userOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!userMenuRef.current?.contains(event.target as Node)) setUserOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setUserOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [userOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const handleSignOut = async () => {
    setUserOpen(false);
    setMenuOpen(false);
    await logout();
    toast.success("Signed out of LearnNest");
  };

  const dashboardHref = dashboardPathFor(user?.role);
  const roleLabel = user ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "";

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--ml-border)] bg-[var(--ml-bg)]">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />

        <div className="hidden items-center gap-1 lg:flex">
          {PUBLIC_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                isActive(item.href)
                  ? "bg-[var(--ml-accent-soft)] text-[#c4492b] dark:text-[#ffb59f]"
                  : "text-[var(--ml-muted)] hover:bg-[var(--ml-surface)] hover:text-[var(--ml-ink)]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle className="hidden sm:grid" />

          {!ready ? (
            <div className="h-10 w-32 animate-pulse rounded-full bg-[var(--ml-border)]" />
          ) : isAuthenticated && user ? (
            <div className="relative hidden sm:block" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserOpen((open) => !open)}
                aria-expanded={userOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 rounded-full border border-[var(--ml-border)] bg-[var(--ml-surface)] py-1.5 pl-1.5 pr-3 transition hover:border-[#ff7a59]"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt=""
                    className="size-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="grid size-8 place-items-center rounded-full bg-[#1f2a5a] text-xs font-bold text-white">
                    {initialsOf(user.name)}
                  </span>
                )}
                <span className="hidden flex-col items-start leading-tight md:flex">
                  <span className="max-w-32 truncate text-sm font-semibold text-[var(--ml-ink)]">
                    {user.name}
                  </span>
                  <span className="text-[11px] text-[var(--ml-muted)]">{roleLabel}</span>
                </span>
                <ChevronDown
                  className={`size-4 text-[var(--ml-muted)] transition ${userOpen ? "rotate-180" : ""}`}
                />
              </button>

              {userOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+12px)] w-60 rounded-3xl border border-[var(--ml-border)] bg-[var(--ml-surface)] p-2 shadow-[0_24px_60px_-24px_rgba(31,42,90,0.35)]"
                >
                  <div className="px-3 pb-2 pt-2">
                    <p className="truncate text-sm font-bold text-[var(--ml-ink)]">{user.name}</p>
                    <p className="truncate text-xs text-[var(--ml-muted)]">{user.email}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${roleStyles[user.role] ?? roleStyles.student}`}
                      >
                        {roleLabel}
                      </span>
                      {user.plan === "pro" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#fff0ea] px-2 py-0.5 text-[11px] font-bold text-[#c4492b]">
                          <Sparkles className="size-3" /> Pro
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="my-1 h-px bg-[var(--ml-border)]" />
                  <Link
                    role="menuitem"
                    href={dashboardHref}
                    className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-semibold text-[var(--ml-ink)] transition hover:bg-[var(--ml-accent-soft)]"
                  >
                    <LayoutDashboard className="size-4 text-[#ff7a59]" /> Dashboard
                  </Link>
                  <Link
                    role="menuitem"
                    href={UPDATE_PROFILE_PATH}
                    className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-semibold text-[var(--ml-ink)] transition hover:bg-[var(--ml-accent-soft)]"
                  >
                    <UserRound className="size-4 text-[#ff7a59]" /> Update Profile
                  </Link>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left text-sm font-semibold text-[var(--ml-muted)] transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                  >
                    <LogOut className="size-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : !isAuthenticated ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href={SIGN_IN_PATH}
                className="rounded-full px-4 py-2.5 text-sm font-semibold text-[var(--ml-ink)] transition hover:text-[#ff7a59]"
              >
                Sign In
              </Link>
              <Link
                href={SIGN_UP_PATH}
                className="ml-cta !px-5 !py-2.5 text-sm"
              >
                Sign Up
              </Link>
            </div>
          ) : null}

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="grid size-10 place-items-center rounded-full border border-[var(--ml-border)] bg-[var(--ml-surface)] text-[var(--ml-ink)] lg:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-[var(--ml-border)] bg-[var(--ml-surface)] px-5 pb-5 pt-3 lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${
                  isActive(item.href)
                    ? "bg-[var(--ml-accent-soft)] text-[#c4492b] dark:text-[#ffb59f]"
                    : "text-[var(--ml-ink)]"
                }`}
              >
                {item.label}
              </Link>
            ))}

            <div className="my-2 h-px bg-[var(--ml-border)]" />

            {isAuthenticated && user ? (
              <>
                <div className="flex items-center gap-3 px-4 py-2">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt="" className="size-9 rounded-full object-cover" />
                  ) : (
                    <span className="grid size-9 place-items-center rounded-full bg-[#1f2a5a] text-xs font-bold text-white">
                      {initialsOf(user.name)}
                    </span>
                  )}
                  <div>
                    <p className="truncate text-sm font-bold text-[var(--ml-ink)]">{user.name}</p>
                    <p className="text-xs text-[var(--ml-muted)]">{roleLabel}</p>
                  </div>
                </div>
                <Link
                  href={dashboardHref}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-[var(--ml-ink)]"
                >
                  <LayoutDashboard className="size-4 text-[#ff7a59]" /> Dashboard
                </Link>
                <Link
                  href={UPDATE_PROFILE_PATH}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-[var(--ml-ink)]"
                >
                  <UserRound className="size-4 text-[#ff7a59]" /> Update Profile
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center gap-2 rounded-2xl px-4 py-3 text-left text-sm font-semibold text-[var(--ml-muted)]"
                >
                  <LogOut className="size-4" /> Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-2 px-2 pt-1">
                <Link
                  href={SIGN_IN_PATH}
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-full border border-[var(--ml-border)] px-4 py-2.5 text-center text-sm font-semibold text-[var(--ml-ink)]"
                >
                  Sign In
                </Link>
                <Link
                  href={SIGN_UP_PATH}
                  onClick={() => setMenuOpen(false)}
                  className="ml-cta flex-1 justify-center text-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <div className="pt-2 sm:hidden">
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
