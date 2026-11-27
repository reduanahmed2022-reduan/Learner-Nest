"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { CourseCard } from "@/components/shared/CourseCard";
import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";
import { apiFetch } from "@/lib/api";
import { CATEGORIES, LEVELS, MODES, MODE_LABELS } from "@/lib/constants";
import type { Course } from "@/lib/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type LoadState = "loading" | "ready" | "error";

interface CoursesResult {
  courses?: Course[];
  total?: number;
  totalPages?: number;
}

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function pageNumbers(current: number, total: number): number[] {
  if (total <= 1) return [1];
  const pages = new Set<number>([1, total, current]);
  for (let offset = 1; offset <= 2; offset += 1) {
    if (current - offset > 1) pages.add(current - offset);
    if (current + offset < total) pages.add(current + offset);
  }
  return [...pages].sort((a, b) => a - b);
}

export default function CoursesPage({ searchParams }: { searchParams: SearchParams }) {
  const router = useRouter();
  const resolved = use(searchParams);

  const search = firstValue(resolved.search).trim();
  const location = firstValue(resolved.location).trim();
  const category = firstValue(resolved.category);
  const level = firstValue(resolved.level);
  const mode = firstValue(resolved.mode);
  const parsedPage = Number.parseInt(firstValue(resolved.page), 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const [searchInput, setSearchInput] = useState(search);
  const [result, setResult] = useState<CoursesResult>({});
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => setLoadState("loading"));

    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "9");
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (level) params.set("level", level);
    if (mode) params.set("mode", mode);
    if (location) params.set("location", location);

    apiFetch<CoursesResult>(`/courses?${params.toString()}`)
      .then((data) => {
        if (!active) return;
        setResult(data ?? {});
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : "We couldn't load courses right now.");
        setLoadState("error");
      });

    return () => {
      active = false;
    };
  }, [search, location, category, level, mode, page, reloadKey]);

  function pushParams(mutate: (params: URLSearchParams) => void) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (location) params.set("location", location);
    if (category) params.set("category", category);
    if (level) params.set("level", level);
    if (mode) params.set("mode", mode);
    if (page > 1) params.set("page", String(page));
    mutate(params);
    const query = params.toString();
    router.push(query ? `/courses?${query}` : "/courses");
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = searchInput.trim();
    pushParams((params) => {
      if (value) params.set("search", value);
      else params.delete("search");
      params.delete("page");
    });
  }

  const courses = Array.isArray(result.courses) ? result.courses : [];
  const total = typeof result.total === "number" ? result.total : courses.length;
  const totalPages = Math.max(1, typeof result.totalPages === "number" ? result.totalPages : 1);
  const hasFilters = Boolean(search || location || category || level || mode);

  function clearFilters() {
    setSearchInput("");
    router.push("/courses");
  }

  return (
    <>
      <Navbar />

      <main>
        <section className="ml-page-hero">
          <div className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8">
            <nav className="flex items-center gap-2 text-xs font-semibold text-white/60">
              <Link href="/" className="hover:text-[var(--ml-accent)]">
                Home
              </Link>
              <ChevronRight className="size-3" />
              <span className="text-white">Courses</span>
            </nav>
            <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <span className="ml-eyebrow text-white/80">The course shelf</span>
                <h1 className="mt-3 text-4xl font-extrabold text-white sm:text-5xl">
                  Find your next course
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-7 text-white/70">
                  Search by subject, level, or how you like to learn. Every listing here is
                  approved and ready to go.
                </p>
              </div>
              <div className="text-sm text-white/70">
                <span className="text-3xl font-extrabold text-white">{total}</span>{" "}
                {total === 1 ? "course" : "courses"} found
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[var(--ml-light)] pb-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="ml-card -mt-10 p-4 sm:p-5">
              <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
                <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-[var(--ml-border)] px-4 py-3">
                  <Search className="size-4 shrink-0 text-[var(--ml-accent)]" />
                  <label htmlFor="course-search" className="sr-only">
                    Search courses
                  </label>
                  <input
                    key={search}
                    id="course-search"
                    defaultValue={search}
                    onChange={(event) => setSearchInput(event.target.value)}
                    placeholder="Search by title, topic, or instructor"
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--ml-muted)]"
                  />
                </div>
                <button type="submit" className="ml-cta px-6 py-3 text-sm">
                  Search
                </button>
              </form>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <label className="text-xs font-bold uppercase tracking-wide text-[var(--ml-muted)]">
                  Category
                  <select
                    value={category}
                    onChange={(event) =>
                      pushParams((params) => {
                        if (event.target.value) params.set("category", event.target.value);
                        else params.delete("category");
                        params.delete("page");
                      })
                    }
                    className="mt-2 w-full rounded-2xl border border-[var(--ml-border)] bg-[var(--ml-bg)] px-4 py-3 text-sm font-semibold normal-case tracking-normal text-[var(--ml-ink)] outline-none"
                  >
                    <option value="">All categories</option>
                    {CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-bold uppercase tracking-wide text-[var(--ml-muted)]">
                  Level
                  <select
                    value={level}
                    onChange={(event) =>
                      pushParams((params) => {
                        if (event.target.value) params.set("level", event.target.value);
                        else params.delete("level");
                        params.delete("page");
                      })
                    }
                    className="mt-2 w-full rounded-2xl border border-[var(--ml-border)] bg-[var(--ml-bg)] px-4 py-3 text-sm font-semibold normal-case tracking-normal text-[var(--ml-ink)] outline-none"
                  >
                    <option value="">All levels</option>
                    {LEVELS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-bold uppercase tracking-wide text-[var(--ml-muted)]">
                  Mode
                  <select
                    value={mode}
                    onChange={(event) =>
                      pushParams((params) => {
                        if (event.target.value) params.set("mode", event.target.value);
                        else params.delete("mode");
                        params.delete("page");
                      })
                    }
                    className="mt-2 w-full rounded-2xl border border-[var(--ml-border)] bg-[var(--ml-bg)] px-4 py-3 text-sm font-semibold normal-case tracking-normal text-[var(--ml-ink)] outline-none"
                  >
                    <option value="">Any mode</option>
                    {MODES.map((item) => (
                      <option key={item} value={item}>
                        {MODE_LABELS[item] ?? item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {hasFilters && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--ml-border)] pt-4">
                  <SlidersHorizontal className="size-4 text-[var(--ml-muted)]" />
                  <span className="text-xs font-semibold text-[var(--ml-muted)]">Active filters:</span>
                  {search && <FilterChip label={`Search: ${search}`} />}
                  {location && <FilterChip label={`Location: ${location}`} />}
                  {category && <FilterChip label={category} />}
                  {level && <FilterChip label={level} />}
                  {mode && <FilterChip label={MODE_LABELS[mode] ?? mode} />}
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-[var(--ml-accent)] hover:underline"
                  >
                    <X className="size-3" /> Clear all
                  </button>
                </div>
              )}
            </div>

            <div className="mt-10 grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loadState === "loading" &&
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="ml-card h-full min-h-[340px] animate-pulse p-5">
                  <div className="aspect-[16/10] rounded-2xl bg-[var(--ml-border)]" />
                  <div className="mt-5 h-4 w-1/3 rounded bg-[var(--ml-border)]" />
                  <div className="mt-4 h-5 w-4/5 rounded bg-[var(--ml-border)]" />
                  <div className="mt-3 h-4 w-full rounded bg-[var(--ml-border)]" />
                </div>
              ))}

            {loadState === "error" && (
              <div className="ml-card col-span-full flex flex-col items-center gap-4 px-6 py-20 text-center">
                <p className="text-lg font-bold">Something went wrong while loading courses.</p>
                <p className="max-w-md text-sm text-[var(--ml-muted)]">{loadError}</p>
                <button
                  type="button"
                  onClick={() => {
                    toast.message("Retrying course search...");
                    setReloadKey((key) => key + 1);
                  }}
                  className="ml-cta px-6 py-3 text-sm"
                >
                  Try again
                </button>
              </div>
            )}

            {loadState === "ready" && courses.length === 0 && (
              <div className="ml-card col-span-full flex flex-col items-center gap-4 px-6 py-20 text-center">
                <span className="grid size-16 place-items-center rounded-3xl bg-[var(--ml-accent-soft)] text-[var(--ml-accent)]">
                  <Search className="size-7" />
                </span>
                <p className="text-lg font-bold">No courses matched those filters.</p>
                <p className="max-w-md text-sm text-[var(--ml-muted)]">
                  Try a different keyword or clear a filter or two.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="ml-cta px-6 py-3 text-sm"
                >
                  Clear filters
                </button>
              </div>
            )}

            {loadState === "ready" &&
              courses.map((course) => (
                <div key={course._id} className="h-full">
                  <CourseCard course={course} />
                </div>
              ))}
            </div>

            {loadState === "ready" && totalPages > 1 && (
              <nav
                aria-label="Course pages"
                className="mt-12 flex flex-wrap items-center justify-center gap-2"
              >
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() =>
                    pushParams((params) => {
                      if (page - 1 <= 1) params.delete("page");
                      else params.set("page", String(page - 1));
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--ml-border)] bg-[var(--ml-surface)] px-4 py-2 text-sm font-bold transition hover:border-[var(--ml-accent)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" /> Prev
                </button>
                {pageNumbers(page, totalPages).map((number, index, array) => (
                  <span key={number} className="flex items-center gap-2">
                    {index > 0 && number - array[index - 1] > 1 && (
                      <span className="px-1 text-sm text-[var(--ml-muted)]">...</span>
                    )}
                    <button
                      type="button"
                      aria-current={number === page ? "page" : undefined}
                      onClick={() =>
                        pushParams((params) => {
                          if (number <= 1) params.delete("page");
                          else params.set("page", String(number));
                        })
                      }
                      className={`grid size-10 place-items-center rounded-[4px] text-sm font-bold transition ${
                        number === page
                          ? "bg-[var(--ml-accent)] text-white"
                          : "border border-[var(--ml-border)] bg-[var(--ml-surface)] hover:border-[var(--ml-accent)]"
                      }`}
                    >
                      {number}
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => pushParams((params) => params.set("page", String(page + 1)))}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--ml-border)] bg-[var(--ml-surface)] px-4 py-2 text-sm font-bold transition hover:border-[var(--ml-accent)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next <ChevronRight className="size-4" />
                </button>
              </nav>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

function FilterChip({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-[var(--ml-accent-soft)] px-3 py-1 text-xs font-bold text-[var(--ml-accent-dark)]">
      {label}
    </span>
  );
}
