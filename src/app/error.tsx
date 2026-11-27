"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Home, RotateCcw, TriangleAlert } from "lucide-react";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("LearnNest route error:", error);
  }, [error]);

  const message =
    typeof error === "object" && error !== null && "message" in error
      ? String((error as { message?: unknown }).message ?? "")
      : "";

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-5 py-20 sm:px-8">
      <div className="ml-card w-full p-8 text-center sm:p-12">
        <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-[var(--ml-accent-soft)] text-[var(--ml-accent)]">
          <TriangleAlert className="size-10" />
        </span>
        <h1 className="mt-7 text-3xl font-black sm:text-4xl">Something took a wrong turn.</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[var(--ml-muted)]">
          This page hit an unexpected snag. Try again, or head back home and keep exploring.
        </p>
        {message && (
          <p className="mx-auto mt-4 max-w-md rounded-2xl bg-[var(--ml-bg)] px-4 py-3 text-xs text-[var(--ml-muted)]">
            {message}
          </p>
        )}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={retry} className="ml-cta px-6 py-3 text-sm">
            <RotateCcw className="size-4" /> Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--ml-border)] px-6 py-3 text-sm font-bold transition hover:border-[var(--ml-accent)]"
          >
            <Home className="size-4" /> Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
