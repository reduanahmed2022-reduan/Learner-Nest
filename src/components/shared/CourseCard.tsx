/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowUpRight, BookOpen, Clock3 } from "lucide-react";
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
    <article className="ml-card flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-28px_rgba(31,42,90,0.45)]">
      <Link href={detailsHref} className="relative block aspect-[16/10] overflow-hidden bg-[#e9ecfb]">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="size-full object-cover transition duration-500 hover:scale-105"
          />
        ) : (
          <span className="flex size-full items-center justify-center bg-[linear-gradient(135deg,#e9ecfb,#fff0ea)] text-[#1f2a5a]">
            <BookOpen className="size-12 opacity-40" />
          </span>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#1f2a5a] shadow-sm">
          {course.category}
        </span>
        {course.level && (
          <span className="absolute bottom-4 right-4 rounded-full bg-[#1f2a5a]/90 px-3 py-1 text-[11px] font-semibold text-white">
            {course.level}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wide text-[var(--ml-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-3.5 text-[#ff7a59]" /> {modeLabel || "Online"}
          </span>
          {course.duration && (
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-3.5 text-[#ff7a59]" /> {course.duration}
            </span>
          )}
        </div>

        <h3 className="mt-3 line-clamp-2 text-lg font-extrabold leading-snug text-[var(--ml-ink)]">
          <Link href={detailsHref} className="transition hover:text-[#ff7a59]">
            {course.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-[var(--ml-muted)]">
          {course.description}
        </p>

        <p className="mt-4 text-xs font-medium text-[var(--ml-muted)]">
          with <span className="font-bold text-[var(--ml-ink)]">{course.instructorName}</span>
        </p>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-[var(--ml-border)] pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ml-muted)]">
              Price
            </p>
            <p className="text-xl font-extrabold text-[#1f2a5a] dark:text-[#ffb59f]">
              {price > 0 ? `$${price.toFixed(2)}` : "Free"}
            </p>
          </div>
          <Link
            href={detailsHref}
            className="ml-cta !px-4 !py-2.5 text-xs sm:text-sm"
            aria-label={`View details for ${course.title}`}
          >
            View Details <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default CourseCard;
