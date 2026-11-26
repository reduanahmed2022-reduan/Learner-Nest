"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import type { ComponentType } from "react";
import { useAuth } from "@/hooks/useAuth";
import * as logoModule from "@/components/shared/Logo";
import * as themeModule from "@/components/shared/ThemeToggle";
import StatusBadge from "./StatusBadge";

const logoRecord = logoModule as unknown as Record<string, unknown>;
const themeRecord = themeModule as unknown as Record<string, unknown>;
const Logo = (logoRecord.default ?? logoRecord.Logo) as ComponentType;
const ThemeToggle = (themeRecord.default ?? themeRecord.ThemeToggle) as ComponentType;

export type DashboardNavbarProps = {
  title?: string;
  onMenuClick?: () => void;
};

export default function DashboardNavbar({ title, onMenuClick }: DashboardNavbarProps) {
  const { user } = useAuth();
  const role = user?.role ?? "student";
  const name = user?.name || user?.email || "Learner";
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "LN";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-[#ECE6DA] bg-[#FAF7F0]/90 px-4 backdrop-blur-md md:px-8">
      {onMenuClick ? (
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#E3DCCF] bg-white text-[#4F46E5] transition hover:border-[#4F46E5] md:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}

      <Logo />

      <span className="hidden h-5 w-px bg-[#E3DCCF] sm:block" aria-hidden="true" />
      <span className="hidden truncate text-sm font-medium text-[#6B6459] sm:block">
        {title ?? "Dashboard"}
      </span>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
        <Link
          href="/"
          className="hidden rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#6B6459] transition hover:bg-white hover:text-[#4F46E5] sm:inline-block"
        >
          Home
        </Link>

        <ThemeToggle />

        <Link
          href="/dashboard/profile"
          className="hidden rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#6B6459] transition hover:bg-white hover:text-[#4F46E5] lg:inline-block"
        >
          Update Profile
        </Link>

        <span className="hidden h-5 w-px bg-[#E3DCCF] sm:block" aria-hidden="true" />

        <div className="flex items-center gap-2.5">
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cover bg-center text-xs font-bold text-white ring-2 ring-white"
            style={
              user?.image
                ? { backgroundImage: `url(${user.image})` }
                : { backgroundImage: "linear-gradient(135deg, #4F46E5, #FF6B5C)" }
            }
            aria-label={name}
          >
            {user?.image ? "" : initials}
          </span>
          <span className="hidden max-w-32 truncate text-sm font-semibold text-[#2F2A24] md:block">
            {name}
          </span>
          <span className="hidden md:block">
            <StatusBadge status={role} />
          </span>
        </div>
      </div>
    </header>
  );
}
