"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Loader2, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { API_URL, apiFetch, type ApiFetchOptions } from "@/lib/api";
import type { Enrollment } from "@/lib/types";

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

export default function MyEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await request<{ enrollments?: Enrollment[] }>(
        "/api/enrollments/my-enrollments"
      );
      const list = data?.enrollments;
      setEnrollments(Array.isArray(list) ? list : []);
    } catch (errorValue) {
      const message = messageOf(errorValue, "Could not load your enrollments");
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

  const handleCancel = async (id: string) => {
    setBusyId(id);

    try {
      await request(`/api/enrollments/${id}`, { method: "DELETE" });
      setEnrollments((items) =>
        items.map((item) =>
          item._id === id ? { ...item, status: "cancelled" } : item
        )
      );
      toast.success("Enrollment cancelled");
    } catch (errorValue) {
      toast.error(messageOf(errorValue, "Could not cancel enrollment"));
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async (id: string) => {
    setBusyId(id);

    try {
      await request(`/api/enrollments/${id}/restore`, { method: "PATCH" });
      setEnrollments((items) =>
        items.map((item) =>
          item._id === id
            ? { ...item, status: "pending", appliedAt: new Date().toISOString() }
            : item
        )
      );
      toast.success("Enrollment restored to pending");
    } catch (errorValue) {
      toast.error(messageOf(errorValue, "Could not restore enrollment"));
    } finally {
      setBusyId(null);
    }
  };

  const canRestore = (status: string) =>
    status === "rejected" || status === "cancelled";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">My Enrollments</h2>
          <p className="mt-1 text-sm text-slate-500">
            All course requests you have submitted.
          </p>
        </div>
        <Link
          href="/courses"
          className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
        >
          Find more courses
        </Link>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      ) : enrollments.length ? (
        <div className="grid gap-4">
          {enrollments.map((item) => (
            <article
              key={item._id}
              className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900">
                    {item.courseTitle || "Untitled course"}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.studentEmail || "No instructor details"}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="mt-5 grid gap-3 text-xs text-slate-500 sm:grid-cols-3">
                <p>
                  <span className="font-semibold text-slate-700">Applied:</span>{" "}
                  {formatDate(item.appliedAt)}
                </p>
                <p>
                  <span className="font-semibold text-slate-700">Schedule:</span>{" "}
                  {item.preferredSchedule || "—"}
                </p>
                <p>
                  <span className="font-semibold text-slate-700">Phone:</span>{" "}
                  {item.studentPhone || "—"}
                </p>
              </div>

              {item.note && (
                <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                  “{item.note}”
                </p>
              )}

              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                {item.status === "pending" && (
                  <button
                    type="button"
                    disabled={busyId === item._id}
                    onClick={() => void handleCancel(item._id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                  >
                    {busyId === item._id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Cancel enrollment
                  </button>
                )}
                {canRestore(item.status) && (
                  <button
                    type="button"
                    disabled={busyId === item._id}
                    onClick={() => void handleRestore(item._id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                  >
                    {busyId === item._id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RotateCcw className="h-3.5 w-3.5" />
                    )}
                    Restore to pending
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <p className="text-lg font-bold text-slate-800">
            {error ? "Enrollments unavailable" : "No enrollments yet"}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {error
              ? "Please reload the page or try again shortly."
              : "Browse approved courses and send your first enrollment request."}
          </p>
          <Link
            href="/courses"
            className="mt-6 inline-block rounded-full bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
          >
            Browse Courses
          </Link>
        </div>
      )}
    </div>
  );
}
