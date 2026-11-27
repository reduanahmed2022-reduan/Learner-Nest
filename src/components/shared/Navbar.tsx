"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Phone,
  Search,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../hooks/useAuth";
import {
  BRAND,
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
  instructor: "bg-[var(--ml-accent-soft)] text-[var(--ml-accent-dark)] dark:bg-[#432a2a] dark:text-[var(--ml-accent)]",
  admin: "bg-[var(--ml-light)] text-[var(--ml-ink)] dark:bg-[#2c3358] dark:text-[#c4ccff]",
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
  const router = useRouter();
  const { user, ready, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [query, setQuery] = useState("");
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

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = query.trim();
    setMenuOpen(false);
    router.push(value ? `/courses?search=${encodeURIComponent(value)}` : "/courses");
  };

  const dashboardHref = dashboardPathFor(user?.role);
  const roleLabel = user ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "";

  return (
    <>
      {/* Top information bar (desktop) */}
      <div className="ml-topbar hidden lg:block">
        <div className="mx-auto flex h-[78px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          <Logo />

          <div className="flex items-center gap-7">
            <a href={`mailto:${BRAND.email}`} className="group flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-[var(--ml-accent-soft)] text-[var(--ml-accent)] transition group-hover:bg-[var(--ml-accent)] group-hover:text-white">
                <Mail className="size-4" />
              </span>
              <span className="leading-tight">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ml-muted)]">
                  Email
                </span>
                <span className="block text-[13px] font-semibold text-[var(--ml-ink)]">
                  {BRAND.email}
                </span>
              </span>
            </a>

            <a href={`tel:${BRAND.phone.replace(/[^+\d]/g, "")}`} className="group flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-[var(--ml-accent-soft)] text-[var(--ml-accent)] transition group-hover:bg-[var(--ml-accent)] group-hover:text-white">
                <Phone className="size-4" />
              </span>
              <span className="leading-tight">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ml-muted)]">
                  Call
                </span>
                <span className="block text-[13px] font-semibold text-[var(--ml-ink)]">
                  {BRAND.phone}
                </span>
              </span>
            </a>

            {ready && isAuthenticated && user ? (
              <Link href={dashboardHref} className="ml-cta px-5 py-2.5 text-sm">
                <LayoutDashboard className="size-4" /> My dashboard
              </Link>
            ) : (
              <Link href={SIGN_UP_PATH} className="ml-cta px-5 py-2.5 text-sm">
                Apply now
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <header className="ml-navbar sticky top-0 z-50 shadow-[0_14px_34px_-24px_rgba(0,0,0,0.9)]">
        <nav className="mx-auto flex h-[64px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          <div className="lg:hidden">
            <Logo tone="light" />
          </div>

          <div className="hidden items-center gap-8 lg:flex">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="ml-nav-link"
                data-active={isActive(item.href)}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <form onSubmit={handleSearch} className="relative hidden xl:block" role="search">
              <label htmlFor="nav-search" className="sr-only">
                Search courses
              </label>
              <input
                id="nav-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search courses"
                className="h-10 w-60 rounded-[4px] border border-white/15 bg-white/5 pl-4 pr-10 text-sm text-white outline-none placeholder:text-white/45 focus:border-[var(--ml-accent)]"
              />
              <button
                type="submit"
                aria-label="Search courses"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 transition hover:text-[var(--ml-accent)]"
              >
                <Search className="size-4" />
              </button>
            </form>

            <ThemeToggle className="!size-10 !border-white/20 !bg-white/5 !text-white hover:!border-[var(--ml-accent)] hover:!text-[var(--ml-accent)] sm:grid" />

            {!ready ? (
              <div className="hidden h-10 w-10 animate-pulse rounded-full bg-white/10 sm:block" />
            ) : isAuthenticated && user ? (
              <div className="relative hidden sm:block" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserOpen((open) => !open)}
                  aria-expanded={userOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2.5 rounded-[4px] border border-white/15 bg-white/5 py-1.5 pl-1.5 pr-3 text-white transition hover:border-[var(--ml-accent)]"
                >
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt="" className="size-8 rounded-full object-cover" />
                  ) : (
                    <span className="grid size-8 place-items-center rounded-full bg-[var(--ml-accent)] text-xs font-bold text-white">
                      {initialsOf(user.name)}
                    </span>
                  )}
                  <span className="hidden flex-col items-start leading-tight md:flex">
                    <span className="max-w-32 truncate text-sm font-semibold text-white">
                      {user.name}
                    </span>
                    <span className="text-[11px] text-white/55">{roleLabel}</span>
                  </span>
                  <ChevronDown
                    className={`size-4 text-white/60 transition ${userOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {userOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-[calc(100%+12px)] w-60 rounded-[6px] border border-[var(--ml-border)] bg-[var(--ml-surface)] p-2 text-[var(--ml-ink)] shadow-[0_24px_60px_-24px_rgba(13,17,40,0.55)]"
                  >
                    <div className="px-3 pb-2 pt-2">
                      <p className="truncate text-sm font-bold">{user.name}</p>
                      <p className="truncate text-xs text-[var(--ml-muted)]">{user.email}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${roleStyles[user.role] ?? roleStyles.student}`}
                        >
                          {roleLabel}
                        </span>
                        {user.plan === "pro" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ml-accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--ml-accent)]">
                            <Sparkles className="size-3" /> Pro
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="my-1 h-px bg-[var(--ml-border)]" />
                    <Link
                      role="menuitem"
                      href={dashboardHref}
                      className="flex items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-sm font-semibold transition hover:bg-[var(--ml-accent-soft)]"
                    >
                      <LayoutDashboard className="size-4 text-[var(--ml-accent)]" /> Dashboard
                    </Link>
                    <Link
                      role="menuitem"
                      href={UPDATE_PROFILE_PATH}
                      className="flex items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-sm font-semibold transition hover:bg-[var(--ml-accent-soft)]"
                    >
                      <UserRound className="size-4 text-[var(--ml-accent)]" /> Update Profile
                    </Link>
                    <button
                      role="menuitem"
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-left text-sm font-semibold text-[var(--ml-muted)] transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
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
                  className="rounded-[4px] px-4 py-2.5 text-sm font-semibold text-white/80 transition hover:text-[var(--ml-accent)]"
                >
                  Sign In
                </Link>
                <Link href={SIGN_UP_PATH} className="ml-cta px-5 py-2.5 text-sm">
                  Sign Up
                </Link>
              </div>
            ) : null}

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="grid size-10 place-items-center rounded-[4px] border border-white/20 bg-white/5 text-white lg:hidden"
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div className="border-t border-white/10 bg-[var(--ml-navy-soft)] px-5 pb-5 pt-3 lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {PUBLIC_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-[4px] px-4 py-3 text-sm font-semibold ${
                    isActive(item.href)
                      ? "bg-[var(--ml-accent)] text-white"
                      : "text-white/80 hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              <form onSubmit={handleSearch} className="mt-3 flex gap-2" role="search">
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search courses"
                  aria-label="Search courses"
                  className="h-11 min-w-0 flex-1 rounded-[4px] border border-white/15 bg-white/5 px-4 text-sm text-white outline-none placeholder:text-white/45 focus:border-[var(--ml-accent)]"
                />
                <button
                  type="submit"
                  aria-label="Search courses"
                  className="grid size-11 place-items-center rounded-[4px] bg-[var(--ml-accent)] text-white"
                >
                  <Search className="size-4" />
                </button>
              </form>

              <div className="my-2 h-px bg-white/10" />

              {isAuthenticated && user ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-2">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.image} alt="" className="size-9 rounded-full object-cover" />
                    ) : (
                      <span className="grid size-9 place-items-center rounded-full bg-[var(--ml-accent)] text-xs font-bold text-white">
                        {initialsOf(user.name)}
                      </span>
                    )}
                    <div>
                      <p className="truncate text-sm font-bold text-white">{user.name}</p>
                      <p className="text-xs text-white/55">{roleLabel}</p>
                    </div>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-[4px] px-4 py-3 text-sm font-semibold text-white/85"
                  >
                    <LayoutDashboard className="size-4 text-[var(--ml-accent)]" /> Dashboard
                  </Link>
                  <Link
                    href={UPDATE_PROFILE_PATH}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-[4px] px-4 py-3 text-sm font-semibold text-white/85"
                  >
                    <UserRound className="size-4 text-[var(--ml-accent)]" /> Update Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex items-center gap-2 rounded-[4px] px-4 py-3 text-left text-sm font-semibold text-white/60"
                  >
                    <LogOut className="size-4" /> Sign Out
                  </button>
                </>
              ) : (
                <div className="flex gap-2 px-2 pt-1">
                  <Link
                    href={SIGN_IN_PATH}
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-[4px] border border-white/20 px-4 py-2.5 text-center text-sm font-semibold text-white"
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
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export default Navbar;
