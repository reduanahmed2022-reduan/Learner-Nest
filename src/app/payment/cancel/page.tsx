import Link from "next/link";
import { ArrowRight, Home, ShieldCheck } from "lucide-react";
import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";

export const metadata = {
  title: "Checkout cancelled",
  description: "Your LearnNest checkout was cancelled. You were not charged.",
};

export default function PaymentCancelPage() {
  return (
    <>
      <Navbar />

      <main className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-5 py-20 sm:px-8">
        <div className="ml-card w-full p-8 text-center sm:p-12">
          <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-[var(--ml-accent-soft)] text-[var(--ml-accent)]">
            <ShieldCheck className="size-10" />
          </span>
          <h1 className="mt-7 text-3xl font-black sm:text-4xl">No charge, no worries.</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[var(--ml-muted)]">
            You cancelled the checkout before it finished. We didn&apos;t charge your card, and your
            account is exactly as it was.
          </p>
          <div className="mt-8 rounded-2xl border border-dashed border-[var(--ml-border)] bg-[var(--ml-bg)] px-5 py-4 text-sm text-[var(--ml-muted)]">
            Changed your mind? Your Pro plan is still waiting whenever you&apos;re ready.
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/pricing" className="ml-cta px-6 py-3 text-sm">
              Back to pricing <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--ml-border)] px-6 py-3 text-sm font-bold transition hover:border-[var(--ml-accent)]"
            >
              <Home className="size-4" /> Back to home
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
