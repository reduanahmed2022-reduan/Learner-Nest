"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, BadgeCheck, Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { apiFetch } from "@/lib/api";
import { dashboardPathFor } from "@/lib/auth";
import { PRO_PRICES } from "@/lib/constants";
import type { UserRole } from "@/lib/types";

const freeFeatures = [
  "Browse every approved course",
  "Apply to courses you love",
  "Track your applications",
  "Learn at your own pace",
];

const proStudentFeatures = [
  "Everything in Free",
  "Pro badge on your profile",
  "Priority support",
  "Support ongoing learning",
];

const proInstructorFeatures = [
  "Everything Free instructors get",
  "Publish unlimited courses",
  "Pro badge on your profile",
  "Full applicant management",
];

export default function PricingPage() {
  const router = useRouter();
  const { user, ready, isAuthenticated } = useAuth();
  const [loadingRole, setLoadingRole] = useState<"student" | "instructor" | null>(null);

  async function handleCheckout(role: "student" | "instructor") {
    if (!ready) return;

    if (!isAuthenticated) {
      toast.error("Please sign in before upgrading your plan");
      router.push("/sign-in?next=%2Fpricing");
      return;
    }

    if (user?.role !== role) {
      toast.error(`This plan is for ${role} accounts only`);
      return;
    }

    setLoadingRole(role);
    try {
      const data = await apiFetch<{ url?: string }>("/payments/checkout", {
        method: "POST",
        auth: true,
        body: {},
      });
      if (!data?.url) throw new Error("The checkout link was missing. Please try again.");
      toast.success("Opening secure checkout...");
      window.location.assign(data.url);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Checkout could not be started.";
      toast.error(message);
      setLoadingRole(null);
    }
  }

  function handleFree(role: UserRole) {
    if (!ready) return;
    if (!isAuthenticated) {
      toast.error("Please sign in to continue");
      router.push("/sign-in?next=%2Fpricing");
      return;
    }
    if (user?.role !== role) {
      toast.error(`This plan is for ${role} accounts only`);
      return;
    }
    router.push(dashboardPathFor(user.role));
  }

  return (
    <>
      <Navbar />

      <main>
        <section className="ml-page-hero">
          <div className="mx-auto max-w-7xl px-5 py-16 text-center sm:px-8 sm:py-20">
            <span className="inline-flex items-center gap-2 border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white">
              <Sparkles className="size-3.5" /> Simple, honest pricing
            </span>
            <h1 className="mt-6 text-4xl font-extrabold text-white sm:text-5xl">
              Pay for the push, not the basics.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-white/70">
              LearnNest is free to start. Pro adds a little more room for learners and instructors
              who want to go further. Cancel whenever you like.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="grid items-stretch gap-6 lg:grid-cols-3">
            {/* Free */}
            <div className="ml-card flex h-full flex-col p-7">
              <p className="text-sm font-bold text-[var(--ml-muted)]">Free</p>
              <p className="mt-4 text-5xl font-black">$0</p>
              <p className="mt-2 text-sm text-[var(--ml-muted)]">Always free. No card required.</p>
              <div className="my-7 h-px bg-[var(--ml-border)]" />
              <ul className="flex-1 space-y-4 text-sm">
                {freeFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="mt-0.5 size-4 shrink-0 text-[var(--ml-accent)]" />
                    <span className="text-[var(--ml-muted)]">{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={!ready}
                onClick={() => handleFree("student")}
                className="mt-8 w-full rounded-full border border-[var(--ml-border)] px-6 py-3.5 text-sm font-bold transition hover:border-[var(--ml-accent)] disabled:opacity-50"
              >
                Get started free <ArrowRight className="ml-1 inline size-4" />
              </button>
            </div>

            {/* Pro Student */}
            <div className="ml-card relative flex h-full flex-col border-[var(--ml-accent)] p-7 shadow-[0_28px_70px_-32px_rgba(255,122,89,0.8)]">
              <span className="absolute -top-3 right-6 rounded-full bg-[var(--ml-accent)] px-4 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                For students
              </span>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-[var(--ml-accent)]">Pro Student</p>
                <BadgeCheck className="size-4 text-[var(--ml-accent)]" />
              </div>
              <p className="mt-4 text-5xl font-black">
                ${PRO_PRICES.student}
                <span className="text-base font-semibold text-[var(--ml-muted)]">/mo</span>
              </p>
              <p className="mt-2 text-sm text-[var(--ml-muted)]">
                A little more support for your learning journey.
              </p>
              <div className="my-7 h-px bg-[var(--ml-border)]" />
              <ul className="flex-1 space-y-4 text-sm">
                {proStudentFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="mt-0.5 size-4 shrink-0 text-[var(--ml-accent)]" />
                    <span className="text-[var(--ml-muted)]">{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={!ready || loadingRole !== null}
                onClick={() => handleCheckout("student")}
                className="ml-cta mt-8 w-full px-6 py-3.5 text-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingRole === "student"
                  ? "Opening checkout..."
                  : "Go Pro as a student"}
              </button>
            </div>

            {/* Pro Instructor */}
            <div className="ml-card flex h-full flex-col p-7">
              <p className="text-sm font-bold text-[var(--ml-ink)]">Pro Instructor</p>
              <p className="mt-4 text-5xl font-black">
                ${PRO_PRICES.instructor}
                <span className="text-base font-semibold text-[var(--ml-muted)]">/mo</span>
              </p>
              <p className="mt-2 text-sm text-[var(--ml-muted)]">
                More space to teach, share, and grow your courses.
              </p>
              <div className="my-7 h-px bg-[var(--ml-border)]" />
              <ul className="flex-1 space-y-4 text-sm">
                {proInstructorFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="mt-0.5 size-4 shrink-0 text-[var(--ml-accent)]" />
                    <span className="text-[var(--ml-muted)]">{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={!ready || loadingRole !== null}
                onClick={() => handleCheckout("instructor")}
                className="mt-8 w-full rounded-full bg-[var(--ml-navy)] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[var(--ml-accent)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingRole === "instructor"
                  ? "Opening checkout..."
                  : "Go Pro as an instructor"}
              </button>
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--ml-border)] bg-[var(--ml-surface)]">
          <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
            <h2 className="text-center text-3xl font-black">Good to know</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {[
                {
                  q: "Can I try LearnNest for free?",
                  a: "Yes. Create a free account, browse courses, and apply without paying anything.",
                },
                {
                  q: "When does Pro start?",
                  a: "Right after your secure Stripe checkout finishes. Your dashboard updates automatically.",
                },
                {
                  q: "Can I switch roles later?",
                  a: "Reach out to us and we'll help you set up the right account for how you want to learn or teach.",
                },
                {
                  q: "How do I cancel?",
                  a: "Manage your subscription from Stripe at any time. No awkward conversations needed.",
                },
              ].map((item) => (
                <div key={item.q} className="ml-card p-6">
                  <h3 className="text-sm font-extrabold">{item.q}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--ml-muted)]">{item.a}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 text-center text-sm text-[var(--ml-muted)]">
              Still deciding?{" "}
              <Link href="/courses" className="font-bold text-[var(--ml-accent)] hover:underline">
                Browse the courses first
              </Link>
              .
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
