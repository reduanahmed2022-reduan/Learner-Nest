"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  BookMarked,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { useAuth } from "@/hooks/useAuth";
import { API_URL, apiFetch, type ApiFetchOptions } from "@/lib/api";
import type { AuthUser, Enrollment } from "@/lib/types";

/** The documented contract is "/api/...", but API_URL may already end in /api. */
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

export default function StudentOverviewPage() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [plan, setPlan] = useState<string>(user?.plan || "free");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    // Keep the two datasets independent: a profile failure must not erase
    // successfully loaded enrollments (and vice versa).
    const [enrollmentsResult, profileResult] = await Promise.allSettled([
      request<{ enrollments?: Enrollment[] }>("/api/enrollments/my-enrollments"),
      request<{ user?: AuthUser }>("/api/auth/me"),
    ]);

    if (enrollmentsResult.status === "fulfilled") {
      const list = enrollmentsResult.value?.enrollments;
      setEnrollments(Array.isArray(list) ? list : []);
    } else {
      const message = messageOf(enrollmentsResult.reason, "Could not load your enrollments");
      setError(message);
      toast.error(message);
    }

    if (profileResult.status === "fulfilled") {
      const profile = profileResult.value?.user;
      setPlan(profile?.plan || "free");
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      void load();
    });
  }, [load]);

  const handleCancel = async (id: string) => {
    setBusyId(id);

    try {
      await request(`/api/enrollments/${id}`, { method: "DELETE" });
      setEnrollments((items) => items.filter((item) => item._id !== id));
      toast.success("Enrollment cancelled");
    } catch (errorValue) {
      toast.error(messageOf(errorValue, "Could not cancel enrollment"));
    } finally {
      setBusyId(null);
    }
  };

  const totalApplied = enrollments.length;
  const accepted = enrollments.filter(
    (item) => item.status === "accepted" || item.status === "confirmed"
  ).length;
  const pending = enrollments.filter((item) => item.status === "pending").length;

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 p-8 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-200">
              Student workspace
            </p>
            <h2 className="mt-2 text-2xl font-extrabold">
              Welcome back, {user?.name?.split(" ")[0] || "there"} 👋
            </h2>
            <p className="mt-2 max-w-xl text-sm text-indigo-100">
              Track your enrollments and discover new courses matched to your goals.
            </p>
          </div>
          <Link
            href="/courses"
            className="rounded-full bg-white px-6 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
          >
            Explore Courses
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Applied" value={totalApplied} icon={BookMarked} />
        <StatCard label="Accepted" value={accepted} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Pending" value={pending} icon={Clock3} tone="amber" />
        <StatCard label="Current Plan" value={plan.toUpperCase()} icon={CreditCard} tone="coral" />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Recent enrollments</h3>
            <p className="mt-1 text-xs text-slate-500">Your latest course requests</p>
          </div>
          <Link
            href="/dashboard/student/my-enrollments"
            className="text-sm font-bold text-indigo-600 hover:underline"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 flex h-32 items-center justify-center rounded-xl bg-slate-50">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          </div>
        ) : enrollments.length ? (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="py-3">Course</th>
                  <th className="py-3">Instructor</th>
                  <th className="py-3">Applied</th>
                  <th className="py-3">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {enrollments.slice(0, 5).map((item) => (
                  <tr key={item._id} className="text-slate-600">
                    <td className="py-4 font-semibold text-slate-800">{item.courseTitle}</td>
                    <td className="py-4">{item.studentEmail || "—"}</td>
                    <td className="py-4 text-xs">{formatDate(item.appliedAt)}</td>
                    <td className="py-4"><StatusBadge status={item.status} /></td>
                    <td className="py-4 text-right">
                      {item.status === "pending" && (
                        <button
                          type="button"
                          disabled={busyId === item._id}
                          onClick={() => void handleCancel(item._id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                        >
                          {busyId === item._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-10 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-indigo-300" />
            <p className="mt-3 text-sm font-semibold text-slate-600">No enrollments yet</p>
            <p className="mt-1 text-xs text-slate-400">
              Find a course you like and enroll in one click.
            </p>
            <Link
              href="/courses"
              className="mt-5 inline-block rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              Browse Courses
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
