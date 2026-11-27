"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Clock3, Home, Info, Sparkles } from "lucide-react";
import { toast } from "sonner";
import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";
import { apiFetch } from "@/lib/api";
import { dashboardPathFor } from "@/lib/auth";
import { useAuth } from "@/hooks/useAuth";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type VerifyState = "verifying" | "success" | "pending" | "error";

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const resolved = use(searchParams);
  const sessionId =
    firstValue(resolved.session_id) || firstValue(resolved.sessionId);
  const { user } = useAuth();

  const [state, setState] = useState<VerifyState>("verifying");
  const [plan, setPlan] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    if (!sessionId) {
      Promise.resolve().then(() => {
        if (!active) return;
        setMessage("No checkout session was found in the link. Nothing has been charged.");
        setState("error");
        toast.error("Missing checkout session. Please try again.");
      });
      return () => {
        active = false;
      };
    }

    apiFetch<{ success?: boolean; plan?: string }>("/payments/verify", {
      method: "POST",
      auth: true,
      body: { sessionId },
    })
      .then((data) => {
        if (!active) return;
        setPlan(typeof data?.plan === "string" && data.plan ? data.plan : null);
        if (data?.success) {
          setState("success");
          toast.success("Your Pro plan is active. Happy learning!");
        } else {
          setState("pending");
          toast.message("Payment is still being confirmed. Check back shortly.");
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        setMessage(error instanceof Error ? error.message : "We couldn't verify this payment.");
        setState("error");
        toast.error("We couldn't verify this payment.");
      });

    return () => {
      active = false;
    };
  }, [sessionId]);

  const dashboardHref = dashboardPathFor(user?.role);

  const content = {
    verifying: {
      icon: Clock3,
      title: "Confirming your payment",
      text: "This usually takes just a moment. Please keep this page open.",
      tone: "text-[var(--ml-ink)]",
    },
    success: {
      icon: CheckCircle2,
      title: "You're on Pro!",
      text: "Your subscription is active. Everything is ready when you are.",
      tone: "text-[#18704a]",
    },
    pending: {
      icon: Clock3,
      title: "Almost there",
      text: "Your payment hasn't been confirmed yet. It may take a few minutes to show up.",
      tone: "text-[#b46a13]",
    },
    error: {
      icon: Info,
      title: "We couldn't confirm this payment",
      text: message || "Something went wrong while checking your checkout session.",
      tone: "text-[var(--ml-accent-dark)]",
    },
  }[state];

  return (
    <>
      <Navbar />

      <main className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-5 py-20 sm:px-8">
        <div className="ml-card w-full p-8 text-center sm:p-12">
          <span
            className={`mx-auto grid size-20 place-items-center rounded-3xl bg-[var(--ml-accent-soft)] ${content.tone} ${
              state === "verifying" ? "animate-pulse" : ""
            }`}
          >
            <content.icon className="size-10" />
          </span>
          <h1 className="mt-7 text-3xl font-black sm:text-4xl">{content.title}</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[var(--ml-muted)]">
            {content.text}
          </p>

          {state === "success" && (
            <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#eaf6f0] px-5 py-2.5 text-sm font-bold text-[#18704a]">
              <Sparkles className="size-4" />
              {plan ? `${plan.charAt(0).toUpperCase()}${plan.slice(1)} plan active` : "Pro plan active"}
            </div>
          )}

          {state === "pending" && (
            <p className="mt-6 text-xs text-[var(--ml-muted)]">
              No further action is needed right now. You can refresh this page later.
            </p>
          )}

          {state === "error" && (
            <p className="mt-6 text-xs text-[var(--ml-muted)]">
              If you were charged, contact us with your checkout details and we&apos;ll sort it out.
            </p>
          )}

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href={dashboardHref} className="ml-cta px-6 py-3 text-sm">
              Go to dashboard <ArrowRight className="size-4" />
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
