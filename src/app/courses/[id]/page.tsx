"use client";

import Link from "next/link";
import { use } from "react";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock3,
  GraduationCap,
  Info,
  Mail,
  ShieldCheck,
} from "lucide-react";
import ApplyForm from "@/components/courses/ApplyForm";
import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { apiFetch } from "@/lib/api";
import { MODE_LABELS } from "@/lib/constants";
import type { Course } from "@/lib/types";

type LoadState = "loading" | "ready" | "error";

export default function CourseDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, ready, isAuthenticated } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => setLoadState("loading"));

    apiFetch<{ course?: Course }>(`/courses/${encodeURIComponent(id)}`)
      .then((data) => {
        if (!active) return;
        if (!data?.course) {
          setLoadError("This course could not be found.");
          setLoadState("error");
          return;
        }
        setCourse(data.course);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : "We couldn't load this course.");
        setLoadState("error");
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  const price = Number(course?.price ?? 0);
  const modeLabel = course ? MODE_LABELS[String(course.mode).toLowerCase()] ?? course.mode : "";

  return (
    <>
      <Navbar />

      <main>
        <section className="ml-page-hero">
          <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
            <nav className="flex items-center gap-2 text-xs font-semibold text-white/60">
              <Link href="/" className="hover:text-[var(--ml-accent)]">
                Home
              </Link>
              <span>/</span>
              <Link href="/courses" className="hover:text-[var(--ml-accent)]">
                Courses
              </Link>
              <span>/</span>
              <span className="text-white">Details</span>
            </nav>
            <h1 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">Course details</h1>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--ml-muted)] transition hover:text-[var(--ml-accent)]"
          >
            <ArrowLeft className="size-4" /> Back to all courses
          </Link>
        </div>

        {loadState === "loading" && (
          <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-20 sm:px-8 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="ml-card animate-pulse p-5">
              <div className="aspect-[16/9] rounded-3xl bg-[var(--ml-border)]" />
              <div className="mt-6 h-5 w-1/4 rounded bg-[var(--ml-border)]" />
              <div className="mt-4 h-9 w-3/4 rounded bg-[var(--ml-border)]" />
              <div className="mt-6 space-y-3">
                {[1, 2, 3, 4].map((line) => (
                  <div key={line} className="h-4 w-full rounded bg-[var(--ml-border)]" />
                ))}
              </div>
            </div>
            <div className="ml-card h-fit animate-pulse p-6">
              <div className="h-4 w-1/3 rounded bg-[var(--ml-border)]" />
              <div className="mt-5 h-10 w-1/2 rounded bg-[var(--ml-border)]" />
              <div className="mt-8 h-24 rounded-2xl bg-[var(--ml-border)]" />
            </div>
          </div>
        )}

        {loadState === "error" && (
          <div className="mx-auto max-w-3xl px-5 pb-24 sm:px-8">
            <div className="ml-card flex flex-col items-center gap-4 px-6 py-20 text-center">
              <span className="grid size-16 place-items-center rounded-3xl bg-[var(--ml-accent-soft)] text-[var(--ml-accent)]">
                <Info className="size-7" />
              </span>
              <h1 className="text-2xl font-black">We couldn&apos;t open this course</h1>
              <p className="max-w-md text-sm leading-7 text-[var(--ml-muted)]">{loadError}</p>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="ml-cta px-6 py-3 text-sm"
                >
                  Try again
                </button>
                <Link
                  href="/courses"
                  className="rounded-full border border-[var(--ml-border)] px-6 py-3 text-sm font-bold transition hover:border-[var(--ml-accent)]"
                >
                  Browse courses
                </Link>
              </div>
            </div>
          </div>
        )}

        {loadState === "ready" && course && (
          <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-20 sm:px-8 lg:grid-cols-[1.4fr_0.6fr]">
            <article className="ml-card overflow-hidden">
              <div className="relative aspect-[16/9] bg-[var(--ml-light)]">
                {course.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center bg-[linear-gradient(135deg,#e9ecfb,var(--ml-accent-soft))] text-[var(--ml-ink)]">
                    <BookOpen className="size-20 opacity-40" />
                  </div>
                )}
                <span className="absolute left-5 top-5 rounded-full bg-white/95 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-[var(--ml-ink)] shadow-sm">
                  {course.category}
                </span>
              </div>

              <div className="p-6 sm:p-9">
                <div className="flex flex-wrap items-center gap-2">
                  {course.level && (
                    <span className="rounded-full bg-[var(--ml-light)] px-3 py-1.5 text-xs font-bold text-[var(--ml-ink)]">
                      {course.level}
                    </span>
                  )}
                  {modeLabel && (
                    <span className="rounded-full bg-[var(--ml-accent-soft)] px-3 py-1.5 text-xs font-bold text-[var(--ml-accent-dark)]">
                      {modeLabel}
                    </span>
                  )}
                  {course.duration && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ml-border)] px-3 py-1.5 text-xs font-bold text-[var(--ml-muted)]">
                      <Clock3 className="size-3.5" /> {course.duration}
                    </span>
                  )}
                </div>

                <h1 className="mt-6 text-3xl font-black leading-tight sm:text-4xl">
                  {course.title}
                </h1>

                <div className="mt-6 flex items-center gap-3 border-y border-[var(--ml-border)] py-5">
                  <span className="grid size-12 place-items-center rounded-2xl bg-[var(--ml-navy)] text-sm font-black text-white">
                    {course.instructorName
                      ?.split(" ")
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")
                      .toUpperCase() || "IN"}
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ml-muted)]">
                      Your instructor
                    </p>
                    <p className="text-sm font-extrabold">{course.instructorName}</p>
                  </div>
                </div>

                <div className="mt-7">
                  <h2 className="text-lg font-extrabold">About this course</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-8 text-[var(--ml-muted)]">
                    {course.description}
                  </p>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                  {[
                    { icon: GraduationCap, title: "Guided by a human", text: "Ask questions and get real answers." },
                    { icon: BookOpen, title: "Clear materials", text: "Everything you need in one place." },
                    { icon: ShieldCheck, title: "Approved listing", text: "Reviewed before it reaches you." },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[var(--ml-border)] p-4"
                    >
                      <item.icon className="size-5 text-[var(--ml-accent)]" />
                      <p className="mt-3 text-sm font-bold">{item.title}</p>
                      <p className="mt-1 text-xs leading-5 text-[var(--ml-muted)]">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <aside className="lg:sticky lg:top-28 lg:h-fit">
              <div className="ml-card p-6">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--ml-muted)]">
                  Course price
                </p>
                <p className="mt-2 text-4xl font-black text-[var(--ml-ink)]">
                  {price > 0 ? `$${price.toFixed(2)}` : "Free"}
                </p>
                <p className="mt-2 text-xs text-[var(--ml-muted)]">
                  {price > 0 ? "One-time course fee" : "No payment needed to apply"}
                </p>

                <div className="mt-6 rounded-2xl bg-[var(--ml-bg)] p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--ml-muted)]">
                    Instructor contact
                  </p>
                  <p className="mt-2 text-sm font-extrabold">{course.instructorName}</p>
                  {course.instructorEmail && (
                    <a
                      href={`mailto:${course.instructorEmail}`}
                      className="mt-1 inline-flex items-center gap-1.5 break-all text-xs text-[var(--ml-muted)] hover:text-[var(--ml-accent)]"
                    >
                      <Mail className="size-3.5 shrink-0" /> {course.instructorEmail}
                    </a>
                  )}
                </div>

                <div className="mt-6">
                  {!ready ? (
                    <div className="h-32 animate-pulse rounded-2xl bg-[var(--ml-border)]" />
                  ) : isAuthenticated && user?.role === "student" ? (
                    <ApplyForm courseId={course._id} />
                  ) : (
                    <div className="rounded-2xl border border-dashed border-[var(--ml-border)] bg-[var(--ml-bg)] p-5 text-center">
                      <Info className="mx-auto size-6 text-[var(--ml-accent)]" />
                      <p className="mt-3 text-sm font-bold">
                        {isAuthenticated
                          ? "Only student accounts can apply"
                          : "Sign in to apply for this course"}
                      </p>
                      <p className="mt-2 text-xs leading-6 text-[var(--ml-muted)]">
                        {isAuthenticated
                          ? "Instructors and admins can browse courses, but applications are reserved for students."
                          : "Create a free student account and send your request in minutes."}
                      </p>
                      {!isAuthenticated && (
                        <div className="mt-4 flex flex-col gap-2">
                          <Link
                            href={`/sign-in?next=${encodeURIComponent(`/courses/${course._id}`)}`}
                            className="ml-cta px-5 py-2.5 text-sm"
                          >
                            Sign in <ArrowRight className="size-4" />
                          </Link>
                          <Link
                            href="/sign-up"
                            className="text-xs font-bold text-[var(--ml-ink)] underline underline-offset-4"
                          >
                            Create an account
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
