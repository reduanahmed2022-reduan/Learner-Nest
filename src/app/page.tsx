/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Calculator,
  Clock3,
  Code2,
  Globe2,
  GraduationCap,
  Languages,
  MapPin,
  Search,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { CourseCard } from "@/components/shared/CourseCard";
import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";
import { apiFetch } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import type { Course } from "@/lib/types";

type LoadState = "loading" | "ready" | "error";

const OFFER_IMAGE =
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=75";

const services = [
  {
    title: "Certified Instructors",
    text: "Every instructor is reviewed before their first course goes live.",
    icon: BadgeCheck,
  },
  {
    title: "Practical Courses",
    text: "Short, focused lessons built around real skills you can use.",
    icon: BookOpen,
  },
  {
    title: "Learn Anywhere",
    text: "Online, offline or hybrid classes that fit around your week.",
    icon: Globe2,
  },
  {
    title: "Career Support",
    text: "Feedback, certificates and a community that keeps you moving.",
    icon: Briefcase,
  },
];

const offerPoints = [
  {
    title: "Flexible schedule",
    text: "Morning, evening or weekend batches — pick what fits your life.",
    icon: Clock3,
  },
  {
    title: "Expert mentors",
    text: "Learn from people who actually work in the field they teach.",
    icon: GraduationCap,
  },
  {
    title: "Small groups",
    text: "Fewer students per class means more attention for you.",
    icon: Users,
  },
  {
    title: "Project based",
    text: "Finish with something real you can show, not just notes.",
    icon: Code2,
  },
  {
    title: "Verified certificates",
    text: "Share a certificate that proves what you actually completed.",
    icon: BadgeCheck,
  },
  {
    title: "Friendly community",
    text: "Ask questions without feeling silly. Everyone starts somewhere.",
    icon: Sparkles,
  },
];

const stats = [
  { value: "2,400+", label: "Happy learners" },
  { value: "120+", label: "Live courses" },
  { value: "85+", label: "Expert instructors" },
  { value: "96%", label: "Completion rate" },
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

const categoryTiles = [
  {
    name: CATEGORIES[0],
    icon: Calculator,
    blurb: "From fractions to calculus, one steady step at a time.",
  },
  {
    name: CATEGORIES[1],
    icon: Code2,
    blurb: "Ship real projects with patient, practical guidance.",
  },
  {
    name: CATEGORIES[2],
    icon: Languages,
    blurb: "Speak with confidence, not just with vocabulary.",
  },
  {
    name: CATEGORIES[4],
    icon: GraduationCap,
    blurb: "Make the invisible forces finally click.",
  },
];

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
        {/* ------------------------------------------------------------------ */}
        {/* Hero                                                               */}
        {/* ------------------------------------------------------------------ */}
        <section className="ml-hero">
          <div className="mx-auto max-w-7xl px-5 pb-16 pt-16 sm:px-8 sm:pb-20 sm:pt-20 lg:pb-24 lg:pt-24">
            <div className="max-w-3xl">
              <span className="ml-eyebrow ml-reveal">
                <span className="h-px w-8 bg-white/70" /> LearnNest · learn with people who care
              </span>
              <h1 className="ml-reveal ml-reveal-delay-1 mt-5 text-4xl font-extrabold leading-[1.08] text-white sm:text-5xl lg:text-[3.75rem]">
                Big ideas feel smaller
                <br className="hidden sm:block" /> in the right company.
              </h1>
              <p className="ml-reveal ml-reveal-delay-2 mt-6 max-w-xl text-base leading-8 text-white/85">
                Find a course that meets you where you are. Real instructors, practical lessons,
                and a community that celebrates every small win.
              </p>

              <div className="ml-reveal ml-reveal-delay-3 mt-8 flex flex-wrap items-center gap-3">
                <Link href="/courses" className="ml-cta px-7 py-3.5 text-sm">
                  Browse courses <ArrowRight className="size-4" />
                </Link>
                <Link href="/sign-up?role=instructor" className="ml-cta-ghost px-7 py-3.5 text-sm">
                  Teach on LearnNest
                </Link>
              </div>

              <div className="ml-reveal ml-reveal-delay-3 mt-9 flex flex-wrap items-center gap-4 text-sm text-white/80">
                <div className="flex -space-x-2">
                  {["AR", "TH", "ML", "SK"].map((initials) => (
                    <span
                      key={initials}
                      className="grid size-9 place-items-center rounded-full border-2 border-white/80 bg-[var(--ml-navy)] text-[10px] font-bold text-white"
                    >
                      {initials}
                    </span>
                  ))}
                </div>
                <span>
                  <strong className="font-bold text-white">2,400+</strong> learners already here
                </span>
              </div>
            </div>

            {/* Search card */}
            <form
              onSubmit={handleSearch}
              className="ml-reveal ml-reveal-delay-3 mt-12 flex w-full max-w-3xl flex-col gap-2 bg-white p-2 shadow-[0_30px_60px_-30px_rgba(13,17,40,0.7)] sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5">
                <BookOpen className="size-5 shrink-0 text-[var(--ml-accent)]" />
                <label htmlFor="hero-specialty" className="sr-only">
                  Speciality
                </label>
                <input
                  id="hero-specialty"
                  value={specialty}
                  onChange={(event) => setSpecialty(event.target.value)}
                  placeholder="What do you want to learn?"
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#0d1128] outline-none placeholder:text-[#8a8a8a]"
                />
              </div>
              <div className="hidden h-8 w-px bg-[#e8e8e8] sm:block" />
              <div className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5">
                <MapPin className="size-5 shrink-0 text-[var(--ml-accent)]" />
                <label htmlFor="hero-location" className="sr-only">
                  Location
                </label>
                <input
                  id="hero-location"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="City or online"
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#0d1128] outline-none placeholder:text-[#8a8a8a]"
                />
              </div>
              <button type="submit" className="ml-cta shrink-0 px-6 py-3 text-sm" aria-label="Search courses">
                <Search className="size-4" /> Search
              </button>
            </form>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* Service strip                                                      */}
        {/* ------------------------------------------------------------------ */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => (
            <div
              key={service.title}
              className={`ml-tile ${index % 2 === 0 ? "ml-tile--orange" : "ml-tile--navy"}`}
            >
              <service.icon className="size-9" strokeWidth={1.5} />
              <h3>{service.title}</h3>
              <p>{service.text}</p>
            </div>
          ))}
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* What we offer                                                      */}
        {/* ------------------------------------------------------------------ */}
        <section className="ml-section bg-[var(--ml-bg)]">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <span className="ml-eyebrow">What we offer</span>
              <h2 className="ml-section-title mt-3">Learning that fits real life</h2>
              <p className="ml-lead mt-4 max-w-lg text-sm">
                No endless catalogues and no pressure. Just clear courses, honest instructors and
                the support you need to finish what you start.
              </p>

              <div className="mt-9 grid gap-x-8 gap-y-7 sm:grid-cols-2">
                {offerPoints.map((point) => (
                  <div key={point.title} className="flex items-start gap-4">
                    <span className="ml-icon-badge shrink-0">
                      <point.icon className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[var(--ml-ink)]">{point.title}</h3>
                      <p className="mt-1 text-[13px] leading-6 text-[var(--ml-muted)]">
                        {point.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -left-4 -top-4 hidden size-40 bg-[var(--ml-accent-soft)] sm:block" />
              <div className="ml-img-frame relative">
                <img
                  src={OFFER_IMAGE}
                  alt="Students learning together"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-2 hidden bg-[var(--ml-accent)] px-6 py-5 text-white shadow-[0_20px_40px_-20px_rgba(253,95,0,0.9)] sm:block">
                <p className="text-2xl font-extrabold leading-none">12+</p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">
                  years of teaching
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* Stats band                                                         */}
        {/* ------------------------------------------------------------------ */}
        <section className="ml-stats-band">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 md:grid-cols-[1fr_1.2fr] md:items-center">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/80">
                LearnNest in numbers
              </span>
              <h2 className="mt-3 max-w-sm text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                Real people, real progress, every single week.
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-y-8 sm:grid-cols-4 sm:divide-x sm:divide-white/25">
              {stats.map((stat) => (
                <div key={stat.label} className="px-2 text-center sm:px-4">
                  <p className="ml-stat-number">{stat.value}</p>
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* Courses                                                            */}
        {/* ------------------------------------------------------------------ */}
        <section id="courses" className="ml-section bg-[var(--ml-light)]">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="ml-eyebrow">Handpicked for you</span>
                <h2 className="ml-section-title mt-3">Courses people finish</h2>
                <p className="ml-lead mt-3 max-w-xl text-sm">
                  No endless catalogues. Just focused courses with instructors who actually reply.
                </p>
              </div>
              <Link href="/courses" className="ml-link-arrow">
                See all courses <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="mt-10 grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {loadState === "loading" &&
                Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="ml-card h-full min-h-[360px] animate-pulse p-5">
                    <div className="aspect-[16/10] rounded-[4px] bg-[var(--ml-border)]" />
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
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* Categories                                                         */}
        {/* ------------------------------------------------------------------ */}
        <section className="ml-section bg-[var(--ml-bg)]">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="text-center">
              <span className="ml-eyebrow">Explore by subject</span>
              <h2 className="ml-section-title mt-3">Start where curiosity is</h2>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categoryTiles.map((tile) => (
                <Link
                  key={tile.name}
                  href={`/courses?category=${encodeURIComponent(tile.name)}`}
                  className="ml-card group flex h-full flex-col p-6 transition hover:-translate-y-1 hover:border-[var(--ml-accent)]"
                >
                  <span className="ml-icon-badge">
                    <tile.icon className="size-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-[var(--ml-ink)]">{tile.name}</h3>
                  <p className="mt-2 flex-1 text-[13px] leading-6 text-[var(--ml-muted)]">
                    {tile.blurb}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ml-accent)]">
                    Browse <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* How it works                                                       */}
        {/* ------------------------------------------------------------------ */}
        <section id="how-it-works" className="ml-section bg-[var(--ml-light)]">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="text-center">
              <span className="ml-eyebrow">How it works</span>
              <h2 className="ml-section-title mt-3">Three steps to unstuck</h2>
              <p className="ml-lead mx-auto mt-3 max-w-xl text-sm">
                Learning should feel welcoming, not complicated. Here&apos;s the whole process.
              </p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {steps.map((step) => (
                <div key={step.number} className="ml-card group relative overflow-hidden p-7">
                  <span className="absolute right-5 top-4 text-5xl font-extrabold text-[var(--ml-border)] transition group-hover:text-[var(--ml-accent-soft)]">
                    {step.number}
                  </span>
                  <span className="ml-icon-badge">
                    <step.icon className="size-6" />
                  </span>
                  <h3 className="mt-6 text-lg font-bold text-[var(--ml-ink)]">{step.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[var(--ml-muted)]">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* CTA band                                                           */}
        {/* ------------------------------------------------------------------ */}
        <section className="ml-cta-band">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-16 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/80">
                Ready when you are
              </span>
              <h2 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                Start learning something that actually changes your week.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/courses" className="ml-cta bg-white !text-[var(--ml-navy)] hover:!bg-white/90">
                Find a course <ArrowRight className="size-4" />
              </Link>
              <Link href="/sign-up" className="ml-cta-ghost">
                Create free account
              </Link>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* Testimonials                                                       */}
        {/* ------------------------------------------------------------------ */}
        <section className="ml-section bg-[var(--ml-bg)]">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="text-center">
              <span className="ml-eyebrow">From our learners</span>
              <h2 className="ml-section-title mt-3">Small stories, big progress</h2>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((item) => (
                <figure key={item.name} className="ml-card flex h-full flex-col p-7">
                  <div className="flex gap-1 text-[var(--ml-accent)]">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className="size-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-5 flex-1 text-sm leading-7 text-[var(--ml-ink)]">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-[var(--ml-border)] pt-5">
                    <span className="grid size-10 place-items-center rounded-full bg-[var(--ml-accent-soft)] text-xs font-bold text-[var(--ml-accent)]">
                      {item.initials}
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-[var(--ml-ink)]">
                        {item.name}
                      </span>
                      <span className="block text-xs text-[var(--ml-muted)]">{item.role}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
