"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { SIGN_IN_PATH } from "@/lib/constants";
import DashboardNavbar from "./DashboardNavbar";

export type DashboardRole = "student" | "instructor" | "admin";

type NavLink = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const linksByRole: Record<DashboardRole, NavLink[]> = {
  student: [
    { href: "/dashboard/student", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/student/my-enrollments", label: "My Enrollments", icon: GraduationCap },
  ],
  instructor: [
    { href: "/dashboard/instructor", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/instructor/post-course", label: "Post Course", icon: PlusCircle },
    { href: "/dashboard/instructor/my-courses", label: "My Courses", icon: BookOpen },
    { href: "/dashboard/instructor/applicants", label: "Applicants", icon: Users },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/courses", label: "Courses", icon: BookOpen },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  ],
};

const ROLE_PREFIX: Record<DashboardRole, string> = {
  student: "/dashboard/student",
  instructor: "/dashboard/instructor",
  admin: "/dashboard/admin",
};

export const dashboardTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/profile": "Update Profile",
  "/dashboard/student": "Student Overview",
  "/dashboard/student/my-enrollments": "My Enrollments",
  "/dashboard/instructor": "Instructor Overview",
  "/dashboard/instructor/post-course": "Post a Course",
  "/dashboard/instructor/my-courses": "My Courses",
  "/dashboard/instructor/applicants": "Applicants",
  "/dashboard/admin": "Admin Overview",
  "/dashboard/admin/users": "Users",
  "/dashboard/admin/courses": "Courses",
  "/dashboard/admin/transactions": "Transactions",
};

function titleFor(pathname: string): string {
  if (dashboardTitles[pathname]) return dashboardTitles[pathname];
  if (pathname.includes("/applicants/")) return "Applicant Details";
  if (pathname.includes("/courses/")) return "Course Details";
  if (pathname.includes("/enrollments/")) return "Enrollment Details";
  return "Dashboard";
}

export type DashboardShellProps = {
  children: ReactNode;
};

export default function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready, isAuthenticated, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const role: DashboardRole =
    user?.role === "instructor" || user?.role === "admin" ? user.role : "student";
  const links = linksByRole[role];
  const title = useMemo(() => titleFor(pathname), [pathname]);

  useEffect(() => {
    if (!ready) return;

    Promise.resolve().then(() => {
      if (!isAuthenticated) {
        router.replace(SIGN_IN_PATH);
        return;
      }
      if (pathname === "/dashboard" || pathname === "/dashboard/") {
        router.replace(ROLE_PREFIX[role]);
        return;
      }
      const match = pathname.match(/^\/dashboard\/(student|instructor|admin)(?:\/|$)/);
      if (match && match[1] !== role) {
        router.replace(ROLE_PREFIX[role]);
      }
    });
  }, [ready, isAuthenticated, pathname, role, router]);

  async function handleSignOut() {
    try {
      await signOut?.();
      toast.success("Signed out of LearnNest");
      router.push("/");
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  }

  if (!ready || !isAuthenticated) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#FAF7F0]">
        <div className="flex items-center gap-3 text-sm font-medium text-[#6B6459]">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#E3DCCF] border-t-[#4F46E5]" />
          Preparing your dashboard…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#2F2A24]">
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-[#2F2A24]/40 backdrop-blur-sm md:hidden"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#ECE6DA] bg-white transition-all duration-200 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:w-20" : "md:w-64"}`}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-[#ECE6DA] px-4">
          <Link href="/" className="flex items-center gap-2 overflow-hidden">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#4F46E5] text-sm font-black text-white shadow-sm">
              LN
            </span>
            <span
              className={`whitespace-nowrap text-lg font-bold tracking-tight text-[#2F2A24] ${
                collapsed ? "md:hidden" : ""
              }`}
            >
              LearnNest
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="grid h-8 w-8 place-items-center rounded-lg text-[#6B6459] hover:bg-[#FAF7F0] md:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden h-8 w-8 place-items-center rounded-lg text-[#6B6459] transition hover:bg-[#FAF7F0] hover:text-[#4F46E5] md:grid"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div className="px-3 py-5">
          <p
            className={`px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-[#A79E91] ${
              collapsed ? "md:hidden" : ""
            }`}
          >
            Workspace
          </p>
          <nav className="space-y-1" aria-label="Dashboard navigation">
            {links.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  title={label}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-[#4F46E5] text-white shadow-sm"
                      : "text-[#6B6459] hover:bg-[#FAF7F0] hover:text-[#4F46E5]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className={collapsed ? "md:hidden" : ""}>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-[#ECE6DA] p-3">
          <Link
            href="/dashboard/profile"
            onClick={() => setMobileOpen(false)}
            title="Update Profile"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#6B6459] transition hover:bg-[#FAF7F0] hover:text-[#4F46E5]"
          >
            <UserRound className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className={collapsed ? "md:hidden" : ""}>Update Profile</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#D9483C] transition hover:bg-[#FF6B5C]/10"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className={collapsed ? "md:hidden" : ""}>Sign out</span>
          </button>
        </div>
      </aside>

      <div
        className={`min-h-screen transition-[padding] duration-200 ${
          collapsed ? "md:pl-20" : "md:pl-64"
        }`}
      >
        <DashboardNavbar title={title} onMenuClick={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
