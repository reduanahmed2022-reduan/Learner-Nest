"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  Loader2,
  PlusCircle,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { useAuth } from "@/hooks/useAuth";
import { API_URL, apiFetch, type ApiFetchOptions } from "@/lib/api";
import type { AuthUser, Course, Enrollment } from "@/lib/types";

function apiPath(path: string): string {
  return /\/api\/?$/i.test(API_URL) ? path.replace(/^\/api(?=\/|$)/, "") : path;
}

function request<T>(path: string, options?: ApiFetchOptions): Promise<T> {
  return apiFetch<T>(apiPath(path), { ...options, auth: true });
}

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function InstructorOverviewPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [applicants, setApplicants] = useState<Enrollment[]>([]);
  const [plan, setPlan] = useState<string>(user?.plan || "free");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    const [coursesResult, applicantsResult, profileResult] = await Promise.allSettled([
      request<{ courses?: Course[] }>("/api/courses/my-courses"),
      request<{ applicants?: Enrollment[] }>("/api/enrollments/instructor-applicants"),
      request<{ user?: AuthUser }>("/api/auth/me"),
    ]);

    if (coursesResult.status === "fulfilled") {
      const list = coursesResult.value?.courses;
      setCourses(Array.isArray(list) ? list : []);
    } else {
      const message = messageOf(coursesResult.reason, "Could not load your courses");
      setError(message);
      toast.error(message);
    }

    if (applicantsResult.status === "fulfilled") {
      const list = applicantsResult.value?.applicants;
      setApplicants(Array.isArray(list) ? list : []);
    } else {
      const message = messageOf(applicantsResult.reason, "Could not load your applicants");
      setError(message);
      toast.error(message);
    }

    if (profileResult.status === "fulfilled") {
      setPlan(profileResult.value?.user?.plan || "free");
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      void load();
    });
  }, [load]);

  const activeCount = courses.filter(
    (item) => item.isActive && item.approvalStatus === "approved"
  ).length;
  const pendingCount = courses.filter(
    (item) => item.approvalStatus === "pending"
  ).length;

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-r from-emerald-700 via-teal-600 to-indigo-600 p-8 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-100">
              Instructor workspace
            </p>
            <h2 className="mt-2 text-2xl font-extrabold">
              Welcome back, {user?.name?.split(" ")[0] || "there"} 👋
            </h2>
            <p className="mt-2 max-w-xl text-sm text-emerald-50">
              Manage your courses, review applicants and grow your teaching career.
            </p>
          </div>
          <Link
            href="/dashboard/instructor/post-course"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
          >
            <PlusCircle className="h-4 w-4" /> Post a Course
          </Link>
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="My Courses" value={courses.length} icon={BookOpenCheck} />
        <StatCard label="Active" value={activeCount} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Pending Review" value={pendingCount} icon={Clock3} tone="amber" />
        <StatCard label="Applicants" value={applicants.length} icon={UsersRound} tone="coral" />
        <StatCard label="Current Plan" value={plan.toUpperCase()} icon={Sparkles} />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Your recent courses</h3>
            <p className="mt-1 text-xs text-slate-500">Approval and visibility at a glance</p>
          </div>
          <Link
            href="/dashboard/instructor/my-courses"
            className="text-sm font-bold text-indigo-600 hover:underline"
          >
            Manage all
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 flex h-32 items-center justify-center rounded-xl bg-slate-50">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          </div>
        ) : courses.length ? (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="py-3">Course</th>
                  <th className="py-3">Category</th>
                  <th className="py-3">Price</th>
                  <th className="py-3">Created</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {courses.slice(0, 5).map((item) => (
                  <tr key={item._id} className="text-slate-600">
                    <td className="py-4 font-semibold text-slate-800">{item.title}</td>
                    <td className="py-4">{item.category || "—"}</td>
                    <td className="py-4">${Number(item.price || 0).toLocaleString("en-US")}</td>
                    <td className="py-4 text-xs">{formatDate(item.createdAt)}</td>
                    <td className="py-4">
                      {item.approvalStatus === "approved" && !item.isActive ? (
                        <StatusBadge status="closed" label="Closed" />
                      ) : (
                        <StatusBadge status={item.approvalStatus || "pending"} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-10 text-center">
            <p className="text-sm font-semibold text-slate-600">No courses posted yet</p>
            <p className="mt-1 text-xs text-slate-400">
              Create your first course to start receiving applicants.
            </p>
            <Link
              href="/dashboard/instructor/post-course"
              className="mt-5 inline-block rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              Post a Course
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
