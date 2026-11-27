export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8" aria-busy="true" aria-live="polite">
      <div className="flex flex-col items-center text-center">
        <span className="size-11 animate-spin rounded-full border-4 border-[var(--ml-border)] border-t-[var(--ml-accent)]" />
        <p className="mt-5 text-sm font-bold text-[var(--ml-muted)]">
          Getting your corner of LearnNest ready...
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="ml-card animate-pulse p-5">
            <div className="aspect-[16/10] rounded-2xl bg-[var(--ml-border)]" />
            <div className="mt-5 h-4 w-1/3 rounded bg-[var(--ml-border)]" />
            <div className="mt-4 h-5 w-4/5 rounded bg-[var(--ml-border)]" />
            <div className="mt-3 h-4 w-full rounded bg-[var(--ml-border)]" />
            <div className="mt-2 h-4 w-2/3 rounded bg-[var(--ml-border)]" />
          </div>
        ))}
      </div>
    </main>
  );
}
