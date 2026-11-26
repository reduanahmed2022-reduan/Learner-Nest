"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  BadgeDollarSign,
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  GraduationCap,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import StatCard from "@/components/dashboard/StatCard";
import { useAuth } from "@/hooks/useAuth";
import { API_URL, apiFetch, type ApiFetchOptions } from "@/lib/api";

function apiPath(path: string): string {
  return /\/api\/?$/i.test(API_URL) ? path.replace(/^\/api(?=\/|$)/, "") : path;
}

function request<T>(path: string, options?: ApiFetchOptions): Promise<T> {
  return apiFetch<T>(apiPath(path), { ...options, auth: true });
}

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

interface AdminStats {
  totalUsers?: number;
  totalStudents?: number;
  totalInstructors?: number;
  totalCourses?: number;
  pendingCourses?: number;
  approvedCourses?: number;
  rejectedCourses?: number;
  totalEnrollments?: number;
  acceptedEnrollments?: number;
  pendingEnrollments?: number;
  totalRevenue?: number;
}

const quickLinks = [
  {
    href: "/dashboard/admin/users",
    label: "Manage Users",
    icon: UsersRound,
    tone: "bg-indigo-50 text-indigo-600",
  },
  {
    href: "/dashboard/admin/courses",
    label: "Course Approval",
    icon: ShieldCheck,
    tone: "bg-amber-50 text-amber-600",
  },
  {
    href: "/dashboard/admin/transactions",
    label: "Transactions",
    icon: BadgeDollarSign,
    tone: "bg-emerald-50 text-emerald-600",
  },
];

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await request<{ stats?: AdminStats }>("/api/admin/stats");
      const payload = data?.stats;
      setStats(payload && typeof payload === "object" ? payload : {});
    } catch (errorValue) {
      const message = messageOf(errorValue, "Could not load admin statistics");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      void load();
    });
  }, [load]);

  const display = (value: number | undefined) =>
    loading ? "…" : Number(value || 0).toLocaleString("en-US");

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-r from-slate-800 via-slate-900 to-indigo-900 p-8 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-300">
              Admin control center
            </p>
            <h2 className="mt-2 text-2xl font-extrabold">
              Platform overview, {user?.name?.split(" ")[0] || "there"} 🛡️
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              Monitor growth, moderate courses and keep payments flowing.
            </p>
          </div>
          <span className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold text-indigo-200">
            {new Date().toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          </span>
        </div>
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Users" value={display(stats.totalUsers)} icon={UsersRound} />
        <StatCard
          label="Students"
          value={display(stats.totalStudents)}
          icon={GraduationCap}
          tone="emerald"
        />
        <StatCard
          label="Instructors"
          value={display(stats.totalInstructors)}
          icon={BookOpenCheck}
          tone="amber"
        />
        <StatCard
          label="Revenue"
          value={loading ? "…" : `$${Number(stats.totalRevenue || 0).toFixed(2)}`}
          icon={BadgeDollarSign}
          tone="coral"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Pending Courses"
          value={display(stats.pendingCourses)}
          icon={Clock3}
          tone="amber"
        />
        <StatCard
          label="Approved Courses"
          value={display(stats.approvedCourses)}
          icon={ShieldCheck}
          tone="emerald"
        />
        <StatCard
          label="Total Enrollments"
          value={display(stats.totalEnrollments)}
          icon={BookOpenCheck}
        />
        <StatCard
          label="Accepted Enrollments"
          value={display(stats.acceptedEnrollments)}
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Pending Enrollments"
          value={display(stats.pendingEnrollments)}
          icon={Clock3}
          tone="amber"
        />
      </div>

      <section>
        <h3 className="mb-4 text-lg font-bold text-slate-900">Quick actions</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          {quickLinks.map(({ href, label, icon: Icon, tone }) => (
            <Link
              key={href}
              href={href}
              className="flex h-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="font-bold text-slate-800">{label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
