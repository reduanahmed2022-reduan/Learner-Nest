"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Loader2, RefreshCw, RotateCcw, X } from "lucide-react";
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

export default function InstructorApplicantsPage() {
  const [applicants, setApplicants] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError("");

    try {
      const data = await request<{ applicants?: Enrollment[] }>(
        "/api/enrollments/instructor-applicants"
      );
      const list = data?.applicants;
      setApplicants(Array.isArray(list) ? list : []);
    } catch (errorValue) {
      const message = messageOf(errorValue, "Could not load applicants");
      setError(message);
      if (!silent) toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Re-fetch on mount and when the tab regains focus, so a fresh enrollment
  // appears without a manual reload. State updates are never made
  // synchronously inside the effect itself.
  useEffect(() => {
    Promise.resolve().then(() => {
      void load();
    });
    const onFocus = () => void load(true);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [load]);

  const handleReview = async (id: string, status: "accepted" | "rejected") => {
    setBusyId(id);

    try {
      await request(`/api/enrollments/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      setApplicants((items) =>
        items.map((item) =>
          item._id === id ? { ...item, status } : item
        )
      );
      toast.success(`Enrollment ${status}`);
    } catch (errorValue) {
      toast.error(messageOf(errorValue, "Could not update enrollment"));
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async (id: string) => {
    setBusyId(id);

    try {
      await request(`/api/enrollments/${id}/restore`, { method: "PATCH" });
      setApplicants((items) =>
        items.map((item) =>
          item._id === id ? { ...item, status: "pending" } : item
        )
      );
      toast.success("Enrollment restored to pending");
    } catch (errorValue) {
      toast.error(messageOf(errorValue, "Could not restore enrollment"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Applicants</h2>
          <p className="mt-1 text-sm text-slate-500">
            Review students who enrolled in your courses.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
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
      ) : applicants.length ? (
        <div className="grid gap-4">
          {applicants.map((item) => (
            <article
              key={item._id}
              className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900">
                    {item.studentName || "Anonymous student"}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.studentEmail} · {item.studentPhone || "No phone"}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Enrolled in
                </p>
                <p className="mt-1 font-bold text-slate-800">
                  {item.courseTitle?.trim() || "Untitled course"}
                </p>
                <p className="mt-1">Preferred schedule: {item.preferredSchedule || "—"}</p>
                {item.note && <p className="mt-1 italic">“{item.note}”</p>}
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                <p className="text-xs text-slate-400">
                  Applied {formatDate(item.appliedAt)}
                </p>
                {item.status === "pending" ? (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => void handleReview(item._id, "accepted")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" /> Accept
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => void handleReview(item._id, "rejected")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <p className="text-xs font-semibold capitalize text-slate-500">
                      Reviewed · {item.status}
                    </p>
                    {item.status === "rejected" && (
                      <button
                        type="button"
                        disabled={busyId === item._id}
                        onClick={() => void handleRestore(item._id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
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
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <p className="text-lg font-bold text-slate-800">
            {error ? "Applicants unavailable" : "No applicants yet"}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {error
              ? "Please reload the page or try again shortly."
              : "Once students enroll in your courses, they will appear here."}
          </p>
        </div>
      )}
    </div>
  );
}
