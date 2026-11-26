"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Atom,
  BadgeCheck,
  BookOpen,
  Calculator,
  Code2,
  Languages,
  MapPin,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { CourseCard } from "@/components/shared/CourseCard";
import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";
import { apiFetch } from "@/lib/api";
import { CATEGORIES, PRO_PRICES } from "@/lib/constants";
import type { Course } from "@/lib/types";

type LoadState = "loading" | "ready" | "error";

const categoryTiles = [
  {
    name: CATEGORIES[0],
    icon: Calculator,
    blurb: "From fractions to calculus, one steady step at a time.",
    tint: "bg-[#e9ecfb]",
  },
  {
    name: CATEGORIES[4],
    icon: Atom,
    blurb: "Make the invisible forces finally click.",
    tint: "bg-[#fff0ea]",
  },
  {
    name: CATEGORIES[1],
    icon: Code2,
    blurb: "Ship real projects with patient, practical guidance.",
    tint: "bg-[#eaf6f0]",
  },
  {
    name: CATEGORIES[2],
    icon: Languages,
    blurb: "Speak with confidence, not just with vocabulary.",
    tint: "bg-[#f4efff]",
  },
];

const steps = [
  {
    number: "01",
    title: "Tell us what you want to learn",
    text: "Search by subject or place. Browse short, honest course pages written by real instructors.",
    icon: Search,
  },
  {
    number: "02",
    title: "Apply in a couple of minutes",
    text: "Send your schedule and a note. Your instructor reviews it and gets back to you personally.",
    icon: BadgeCheck,
  },
  {
    number: "03",
    title: "Learn, ask, and actually finish",
    text: "Small groups, clear lessons, and a mentor who remembers where you started.",
    icon: Sparkles,
  },
];

const testimonials = [
  {
    quote:
      "I finally stopped restarting. My instructor broke algebra into tiny pieces and checked in every week.",
    name: "Ayesha R.",
    role: "Student · Mathematics",
    initials: "AR",
  },
  {
    quote:
      "The IELTS course felt like practising with a friend who happened to know exactly what the exam wants.",
    name: "Tanvir H.",
    role: "Student · IELTS",
    initials: "TH",
  },
  {
    quote:
      "Posting a course took minutes, and the applicants were genuinely serious about learning.",
    name: "Marcus L.",
    role: "Instructor · Programming",
    initials: "ML",
  },
];

function Newsletter() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSending(true);
    Promise.resolve().then(() => {
      toast.success("You're on the list! Watch your inbox for new courses.");
      setEmail("");
      setSending(false);
    });
  }

  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
      <div className="ml-card relative overflow-hidden bg-[#1f2a5a] px-6 py-12 text-white sm:px-12">
        <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-[#ff7a59]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/4 size-72 rounded-full bg-white/10 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ffb59f]">
              The good stuff, weekly
            </p>
            <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
              One small email to keep your learning moving.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-7 text-white/70">
              New courses, study notes, and the occasional nudge. No noise, unsubscribe anytime.
            </p>
          </div>
          <form onSubmit={subscribe} className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-sm text-white outline-none placeholder:text-white/50 focus:border-[#ff7a59]"
            />
            <button
              type="submit"
              disabled={sending}
              className="rounded-full bg-[#ff7a59] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#ef6a49] disabled:opacity-60"
            >
              {sending ? "Joining..." : "Join the list"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [specialty, setSpecialty] = useState("");
  const [location, setLocation] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => setLoadState("loading"));

    apiFetch<{ courses?: Course[] }>("/courses?limit=6")
      .then((data) => {
        if (!active) return;
        setCourses(Array.isArray(data.courses) ? data.courses : []);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : "We couldn't load the courses.");
        setLoadState("error");
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (specialty.trim()) params.set("search", specialty.trim());
    if (location.trim()) params.set("location", location.trim());
    const query = params.toString();
    router.push(query ? `/courses?${query}` : "/courses");
  }

  return (
    <>
      <Navbar />

      <main>
        {/* Hero */}
        <section className="ml-hero">
          <div className="mx-auto max-w-7xl px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
            <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#ff7a59]/30 bg-[#fff0ea] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#c4492b]">
                  <Sparkles className="size-3.5" /> LearnNest · learn with people who care
                </span>
                <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                  Big ideas feel smaller
                  <br />
                  in the <span className="text-[#ff7a59]">right company.</span>
                </h1>
                <p className="mt-6 max-w-xl text-base leading-8 text-[var(--ml-muted)]">
                  Find a course that meets you where you are. Real instructors, practical lessons,
                  and a community that celebrates every small win.
                </p>

                <form
                  onSubmit={handleSearch}
                  className="ml-card mt-9 flex w-full max-w-2xl flex-col gap-2 p-2 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2">
                    <BookOpen className="size-5 shrink-0 text-[#ff7a59]" />
                    <label htmlFor="hero-specialty" className="sr-only">
                      Speciality
                    </label>
                    <input
                      id="hero-specialty"
                      value={specialty}
                      onChange={(event) => setSpecialty(event.target.value)}
                      placeholder="What do you want to learn?"
                      className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--ml-muted)]"
                    />
                  </div>
                  <div className="hidden h-8 w-px bg-[var(--ml-border)] sm:block" />
                  <div className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2">
                    <MapPin className="size-5 shrink-0 text-[#ff7a59]" />
                    <label htmlFor="hero-location" className="sr-only">
                      Location
                    </label>
                    <input
                      id="hero-location"
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      placeholder="City or online"
                      className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--ml-muted)]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="ml-cta shrink-0 px-6 py-3 text-sm"
                    aria-label="Search courses"
                  >
                    <Search className="size-4" /> Search
                  </button>
                </form>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link href="/courses" className="ml-cta px-6 py-3 text-sm">
                    Browse courses <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href="/sign-up?role=instructor"
                    className="text-sm font-bold text-[#1f2a5a] underline decoration-[#ff7a59] decoration-2 underline-offset-4 transition hover:text-[#ff7a59]"
                  >
                    Teach on LearnNest
                  </Link>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-md">
                <div className="absolute -left-6 -top-6 size-24 rounded-[32px] bg-[#ff7a59]/15" />
                <div className="ml-card relative p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--ml-muted)]">
                      This week at LearnNest
                    </span>
                    <span className="rounded-full bg-[#fff0ea] px-3 py-1 text-xs font-bold text-[#c4492b]">
                      New
                    </span>
                  </div>
                  <div className="mt-6 space-y-4">
                    {[
                      { title: "Algebra, without the fear", tag: "Mathematics", icon: Calculator },
                      { title: "Build your first web app", tag: "Programming", icon: Code2 },
                      { title: "Speak up in IELTS", tag: "IELTS", icon: Languages },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="flex items-center gap-4 rounded-2xl border border-[var(--ml-border)] p-4"
                      >
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#e9ecfb] text-[#1f2a5a]">
                          <item.icon className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold">{item.title}</p>
                          <p className="text-xs text-[var(--ml-muted)]">{item.tag}</p>
                        </div>
                        <ArrowRight className="ml-auto size-4 shrink-0 text-[#ff7a59]" />
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 flex items-center gap-2 border-t border-[var(--ml-border)] pt-5 text-sm">
                    <div className="flex -space-x-2">
                      {["AR", "TH", "ML", "SK"].map((initials) => (
                        <span
                          key={initials}
                          className="grid size-8 place-items-center rounded-full border-2 border-[var(--ml-surface)] bg-[#1f2a5a] text-[10px] font-bold text-white"
                        >
                          {initials}
                        </span>
                      ))}
                    </div>
                    <span className="text-[var(--ml-muted)]">
                      <strong className="text-[var(--ml-ink)]">2,400+</strong> learners already here
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured courses */}
        <section id="courses" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff7a59]">
                Handpicked for you
              </p>
              <h2 className="mt-3 text-3xl font-black sm:text-4xl">Courses people finish</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--ml-muted)]">
                No endless catalogues. Just focused courses with instructors who actually reply.
              </p>
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#1f2a5a] transition hover:text-[#ff7a59]"
            >
              See all courses <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-10 grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loadState === "loading" &&
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="ml-card h-full min-h-[360px] animate-pulse p-5">
                  <div className="aspect-[16/10] rounded-2xl bg-[var(--ml-border)]" />
                  <div className="mt-5 h-4 w-1/3 rounded bg-[var(--ml-border)]" />
                  <div className="mt-4 h-5 w-4/5 rounded bg-[var(--ml-border)]" />
                  <div className="mt-3 h-4 w-full rounded bg-[var(--ml-border)]" />
                  <div className="mt-2 h-4 w-2/3 rounded bg-[var(--ml-border)]" />
                </div>
              ))}

            {loadState === "error" && (
              <div className="ml-card col-span-full flex flex-col items-center gap-4 px-6 py-16 text-center">
                <p className="text-lg font-bold">We couldn&apos;t load the courses just yet.</p>
                <p className="max-w-md text-sm text-[var(--ml-muted)]">{loadError}</p>
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="ml-cta px-6 py-3 text-sm"
                >
                  Try again
                </button>
              </div>
            )}

            {loadState === "ready" && courses.length === 0 && (
              <div className="ml-card col-span-full px-6 py-16 text-center">
                <p className="text-lg font-bold">No featured courses right now.</p>
                <p className="mt-2 text-sm text-[var(--ml-muted)]">
                  New courses are added every week. Check back soon.
                </p>
              </div>
            )}

            {loadState === "ready" &&
              courses.map((course) => (
                <div key={course._id} className="h-full">
                  <CourseCard course={course} />
                </div>
              ))}
          </div>
        </section>

        {/* Categories */}
        <section className="border-y border-[var(--ml-border)] bg-[var(--ml-surface)]">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff7a59]">
                Explore by subject
              </p>
              <h2 className="mt-3 text-3xl font-black sm:text-4xl">Start where curiosity is</h2>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categoryTiles.map((tile) => (
                <Link
                  key={tile.name}
                  href={`/courses?category=${encodeURIComponent(tile.name)}`}
                  className="ml-card group flex h-full flex-col p-6 transition hover:-translate-y-1 hover:border-[#ff7a59] hover:shadow-[0_28px_60px_-28px_rgba(255,122,89,0.55)]"
                >
                  <span
                    className={`grid size-14 place-items-center rounded-2xl ${tile.tint} text-[#1f2a5a]`}
                  >
                    <tile.icon className="size-6" />
                  </span>
                  <h3 className="mt-5 text-xl font-extrabold">{tile.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-[var(--ml-muted)]">{tile.blurb}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#ff7a59]">
                    Browse <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff7a59]">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">Three steps to unstuck</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[var(--ml-muted)]">
              Learning should feel welcoming, not complicated. Here&apos;s the whole process.
            </p>
          </div>
          <div className="relative mt-12 grid gap-6 md:grid-cols-3">
            <div className="absolute left-[16.666%] right-[16.666%] top-12 hidden h-px bg-[var(--ml-border)] md:block" />
            {steps.map((step) => (
              <div key={step.number} className="ml-card relative p-7">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#fff0ea] text-[#ff7a59]">
                  <step.icon className="size-6" />
                </span>
                <span className="absolute right-6 top-6 text-4xl font-black text-[var(--ml-border)]">
                  {step.number}
                </span>
                <h3 className="mt-6 text-lg font-extrabold">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--ml-muted)]">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing preview */}
        <section className="border-y border-[var(--ml-border)] bg-[var(--ml-surface)]">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff7a59]">
                Simple pricing
              </p>
              <h2 className="mt-3 text-3xl font-black sm:text-4xl">Learn free. Go Pro when it helps.</h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[var(--ml-muted)]">
                Start with a free account. Upgrade only when you want the extra room to grow.
              </p>
            </div>
            <div className="mx-auto mt-10 grid max-w-3xl gap-6 md:grid-cols-2">
              <div className="ml-card p-7">
                <p className="text-sm font-bold text-[var(--ml-muted)]">Free</p>
                <p className="mt-3 text-4xl font-black">$0</p>
                <p className="mt-2 text-sm text-[var(--ml-muted)]">Forever free, no card needed.</p>
                <ul className="mt-6 space-y-3 text-sm">
                  {["Browse approved courses", "Apply to courses", "Track your applications"].map(
                    (feature) => (
                      <li key={feature} className="flex items-center gap-2">
                        <BadgeCheck className="size-4 text-[#ff7a59]" /> {feature}
                      </li>
                    ),
                  )}
                </ul>
              </div>
              <div className="ml-card border-[#ff7a59] p-7 shadow-[0_24px_60px_-30px_rgba(255,122,89,0.7)]">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-[#ff7a59]">Pro</p>
                  <span className="rounded-full bg-[#fff0ea] px-3 py-1 text-[11px] font-bold text-[#c4492b]">
                    Most loved
                  </span>
                </div>
                <p className="mt-3 text-4xl font-black">
                  ${PRO_PRICES.student}
                  <span className="text-base font-semibold text-[var(--ml-muted)]">/mo</span>
                </p>
                <p className="mt-2 text-sm text-[var(--ml-muted)]">For students. Instructors: ${PRO_PRICES.instructor}/mo.</p>
                <ul className="mt-6 space-y-3 text-sm">
                  {["Everything in Free", "Pro badge on your profile", "Support ongoing learning"].map(
                    (feature) => (
                      <li key={feature} className="flex items-center gap-2">
                        <BadgeCheck className="size-4 text-[#ff7a59]" /> {feature}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </div>
            <div className="mt-8 text-center">
              <Link href="/pricing" className="ml-cta px-6 py-3 text-sm">
                Compare all plans <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff7a59]">
              From our learners
            </p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">Small stories, big progress</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <figure key={item.name} className="ml-card flex h-full flex-col p-7">
                <div className="flex gap-1 text-[#ff7a59]">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="size-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-5 flex-1 text-sm leading-7 text-[var(--ml-ink)]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-[var(--ml-border)] pt-5">
                  <span className="grid size-10 place-items-center rounded-full bg-[#e9ecfb] text-xs font-black text-[#1f2a5a]">
                    {item.initials}
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{item.name}</span>
                    <span className="block text-xs text-[var(--ml-muted)]">{item.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <Newsletter />
      </main>

      <Footer />
    </>
  );
}
