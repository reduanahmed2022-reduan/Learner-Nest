"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Loader2, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { API_URL, apiFetch, type ApiFetchOptions } from "@/lib/api";
import type { ApprovalStatus, Course } from "@/lib/types";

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

type Filter = "all" | ApprovalStatus;

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await request<{
        courses?: Course[];
        pendingCourses?: Course[];
      }>("/api/courses/admin/pending");
      const list = data?.courses ?? data?.pendingCourses;
      setCourses(Array.isArray(list) ? list : []);
    } catch (errorValue) {
      const message = messageOf(errorValue, "Could not load courses for review");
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

  const handleReview = async (
    course: Course,
    approvalStatus: "approved" | "rejected"
  ) => {
    setBusyId(course._id);

    try {
      await request(`/api/courses/admin/review/${course._id}`, {
        method: "PATCH",
        body: { approvalStatus },
      });
      setCourses((items) =>
        items.map((item) =>
          item._id === course._id
            ? {
                ...item,
                approvalStatus,
                isActive: approvalStatus === "approved",
              }
            : item
        )
      );
      toast.success(
        approvalStatus === "approved" ? "Course approved" : "Course rejected"
      );
    } catch (errorValue) {
      toast.error(messageOf(errorValue, "Could not review course"));
    } finally {
      setBusyId(null);
    }
  };

  // Reject is destructive, so ask for confirmation in a toast first.
  const confirmReject = (course: Course) => {
    toast("Reject this course?", {
      description: course.title,
      action: {
        label: "Confirm reject",
        onClick: () => void handleReview(course, "rejected"),
      },
      cancel: "Cancel",
    });
  };

  const shown =
    filter === "all"
      ? courses
      : courses.filter((item) => (item.approvalStatus || "pending") === filter);
  const pendingCount = courses.filter(
    (item) => (item.approvalStatus || "pending") === "pending"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Course Approval</h2>
          <p className="mt-1 text-sm text-slate-500">
            {pendingCount} pending · {courses.length} courses in review
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["all", "pending", "approved", "rejected"] as Filter[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-3 py-2 text-xs font-bold capitalize transition min-[390px]:px-4 ${
                filter === item
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-400"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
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
      ) : shown.length ? (
        <div className="grid gap-4">
          {shown.map((course) => (
            <article
              key={course._id}
              className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900">{course.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {course.category} · {course.level} · {course.mode} · by{" "}
                    {course.instructorEmail}
                  </p>
                </div>
                <StatusBadge status={course.approvalStatus || "pending"} />
              </div>

              <p className="mt-3 line-clamp-2 text-xs leading-6 text-slate-500">
                {course.description}
              </p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-500">
                  ${Number(course.price || 0).toLocaleString("en-US")} ·{" "}
                  {course.duration || "—"} · {formatDate(course.createdAt)}
                </p>
                {(course.approvalStatus || "pending") === "pending" ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busyId === course._id}
                      onClick={() => void handleReview(course, "approved")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === course._id}
                      onClick={() => confirmReject(course)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                ) : (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5" /> Reviewed
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <p className="text-lg font-bold text-slate-800">
            {error ? "Review queue unavailable" : "Nothing to review"}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {error
              ? "Please reload the page or try again shortly."
              : "No courses match this filter."}
          </p>
        </div>
      )}
    </div>
  );
}
