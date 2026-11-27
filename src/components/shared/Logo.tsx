import Link from "next/link";
import { BookOpenCheck } from "lucide-react";
import { BRAND } from "../../lib/constants";

type LogoProps = {
  className?: string;
  href?: string;
  compact?: boolean;
  /** Use the light variant on dark backgrounds such as the navy navbar. */
  tone?: "default" | "light";
};

export function Logo({ className = "", href = "/", compact = false, tone = "default" }: LogoProps) {
  const isLight = tone === "light";

  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label={`${BRAND.name} home`}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-[4px] bg-[var(--ml-accent)] text-white shadow-[0_10px_22px_-12px_rgba(253,95,0,0.9)] transition-transform group-hover:-rotate-3">
        <BookOpenCheck className="size-5" strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-[1.3rem] font-extrabold tracking-tight ${
            isLight ? "text-white" : "text-[var(--ml-ink)]"
          }`}
        >
          Learn<span className="text-[var(--ml-accent)]">Nest</span>
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[0.58rem] font-semibold uppercase tracking-[0.24em] ${
              isLight ? "text-white/55" : "text-[var(--ml-muted)]"
            }`}
          >
            learn together
          </span>
        )}
      </span>
    </Link>
  );
}

export default Logo;
