/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowUpRight, BookOpen, Clock3, UserRound } from "lucide-react";
import { MODE_LABELS } from "../../lib/constants";
import type { Course } from "../../lib/types";

type CourseCardProps = {
  course: Course;
  href?: string;
};

export function CourseCard({ course, href }: CourseCardProps) {
  const detailsHref = href ?? `/courses/${course._id}`;
  const price = Number(course.price ?? 0);
  const modeLabel = MODE_LABELS[String(course.mode).toLowerCase()] ?? course.mode;

  return (
    <article className="group ml-card flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-30px_rgba(13,17,40,0.55)]">
      <Link href={detailsHref} className="relative block aspect-[16/10] overflow-hidden bg-[var(--ml-light)]">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="size-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex size-full items-center justify-center bg-[linear-gradient(135deg,#fff2ea,#ffe3d1)] text-[var(--ml-accent)]">
            <BookOpen className="size-12 opacity-60" />
          </span>
        )}

        <span className="ml-price-tag">
          {price > 0 ? (
            <>
              <span className="text-[11px] font-medium opacity-80">$</span>
              {price.toFixed(0)}
            </>
          ) : (
            "Free"
          )}
        </span>

        <span className="absolute left-0 top-4 bg-[var(--ml-navy)]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
          {course.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--ml-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-3.5 text-[var(--ml-accent)]" /> {modeLabel || "Online"}
          </span>
          {course.duration && (
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-3.5 text-[var(--ml-accent)]" /> {course.duration}
            </span>
          )}
          {course.level && (
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="size-3.5 text-[var(--ml-accent)]" /> {course.level}
            </span>
          )}
        </div>

        <h3 className="mt-3 line-clamp-2 text-lg font-bold leading-snug text-[var(--ml-heading)]">
          <Link href={detailsHref} className="transition hover:text-[var(--ml-accent)]">
            {course.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-[var(--ml-muted)]">
          {course.description}
        </p>

        <p className="mt-4 text-xs font-medium text-[var(--ml-muted)]">
          with <span className="font-bold text-[var(--ml-ink)]">{course.instructorName}</span>
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--ml-border)] pt-4">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ml-muted)]">
            {price > 0 ? "Enroll now" : "Free course"}
          </span>
          <Link
            href={detailsHref}
            className="ml-cta !px-4 !py-2.5 text-xs"
            aria-label={`View details for ${course.title}`}
          >
            Read More <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default CourseCard;
