import Link from "next/link";
import { Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-5 py-20 sm:px-8">
      <div className="ml-card w-full p-8 text-center sm:p-12">
        <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-[var(--ml-accent-soft)] text-[var(--ml-accent)]">
          <SearchX className="size-10" />
        </span>
        <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-[var(--ml-accent)]">404</p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">This page isn&apos;t in the nest.</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[var(--ml-muted)]">
          The link may have moved or never existed. Let&apos;s get you back to something useful.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="ml-cta px-6 py-3 text-sm">
            <Home className="size-4" /> Back to Home
          </Link>
          <Link
            href="/courses"
            className="rounded-full border border-[var(--ml-border)] px-6 py-3 text-sm font-bold transition hover:border-[var(--ml-accent)]"
          >
            Browse courses
          </Link>
        </div>
      </div>
    </main>
  );
}
