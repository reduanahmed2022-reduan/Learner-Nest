"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ExternalLink,
  Loader2,
  Pencil,
  PlusCircle,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/StatusBadge";
import CourseForm from "@/components/courses/CourseForm";
import { API_URL, apiFetch, type ApiFetchOptions } from "@/lib/api";
import type { Course } from "@/lib/types";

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

export default function MyCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Course | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await request<{ courses?: Course[] }>("/api/courses/my-courses");
      const list = data?.courses;
      setCourses(Array.isArray(list) ? list : []);
    } catch (errorValue) {
      const message = messageOf(errorValue, "Could not load your courses");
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

  const handleToggle = async (course: Course) => {
    const next = !course.isActive;
    setBusyId(course._id);

    try {
      const data = await request<{
        isActive?: boolean;
        course?: { isActive?: boolean };
      }>(`/api/courses/${course._id}/status`, {
        method: "PATCH",
        body: { isActive: next },
      });
      const applied = data?.isActive ?? data?.course?.isActive ?? next;
      setCourses((items) =>
        items.map((item) =>
          item._id === course._id ? { ...item, isActive: applied } : item
        )
      );
      toast.success(applied ? "Course is now active" : "Course closed");
    } catch (errorValue) {
      toast.error(messageOf(errorValue, "Could not update course status"));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (course: Course) => {
    if (!window.confirm(`Delete “${course.title}”? This cannot be undone.`)) return;

    setBusyId(course._id);

    try {
      await request(`/api/courses/${course._id}`, { method: "DELETE" });
      setCourses((items) => items.filter((item) => item._id !== course._id));
      toast.success("Course deleted");
    } catch (errorValue) {
      toast.error(messageOf(errorValue, "Could not delete course"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">My Courses</h2>
          <p className="mt-1 text-sm text-slate-500">
            Edit, pause or remove your courses.
          </p>
        </div>
        <Link
          href="/dashboard/instructor/post-course"
          className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
        >
          <PlusCircle className="h-4 w-4" /> New course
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
      ) : courses.length ? (
        <div className="grid gap-4">
          {courses.map((course) => (
            <article
              key={course._id}
              className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900">{course.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {course.category} · {course.level} · {course.mode}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    status={course.approvalStatus || "pending"}
                    label={`Approval: ${course.approvalStatus || "pending"}`}
                  />
                  <StatusBadge
                    status={
                      course.approvalStatus === "approved"
                        ? course.isActive
                          ? "active"
                          : "closed"
                        : "closed"
                    }
                    label={
                      course.approvalStatus === "approved"
                        ? `Listing: ${course.isActive ? "Active" : "Closed"}`
                        : "Listing: Not public"
                    }
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
                <span>
                  <span className="font-semibold text-slate-700">Price:</span> $
                  {Number(course.price || 0).toLocaleString("en-US")}
                </span>
                <span>
                  <span className="font-semibold text-slate-700">Duration:</span>{" "}
                  {course.duration || "—"}
                </span>
                <span>
                  <span className="font-semibold text-slate-700">Created:</span>{" "}
                  {formatDate(course.createdAt)}
                </span>
              </div>

              <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(course)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                {course.approvalStatus === "approved" && (
                  <button
                    type="button"
                    disabled={busyId === course._id}
                    onClick={() => void handleToggle(course)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busyId === course._id
                      ? "Updating…"
                      : course.isActive
                        ? "Close course"
                        : "Reopen course"}
                  </button>
                )}
                {course.approvalStatus === "approved" && course.isActive && (
                  <Link
                    href={`/courses/${course._id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> View live
                  </Link>
                )}
                <button
                  type="button"
                  disabled={busyId === course._id}
                  onClick={() => void handleDelete(course)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <p className="text-lg font-bold text-slate-800">
            {error ? "Courses unavailable" : "No courses yet"}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {error
              ? "Please reload the page or try again shortly."
              : "Post your first course and start building your roster."}
          </p>
          <Link
            href="/dashboard/instructor/post-course"
            className="mt-6 inline-block rounded-full bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
          >
            Post a Course
          </Link>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[200] flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:p-8">
          <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl sm:p-8">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Edit Course</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close editor"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <CourseForm
              initial={editing}
              onDone={() => {
                setEditing(null);
                void load();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
