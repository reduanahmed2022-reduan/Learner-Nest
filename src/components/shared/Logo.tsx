import Link from "next/link";
import { BookOpenCheck } from "lucide-react";
import { BRAND } from "../../lib/constants";

type LogoProps = {
  className?: string;
  href?: string;
  compact?: boolean;
};

export function Logo({ className = "", href = "/", compact = false }: LogoProps) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label={`${BRAND.name} home`}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#1f2a5a] text-white shadow-[0_8px_20px_-8px_rgba(31,42,90,0.6)] transition-transform group-hover:-rotate-3">
        <BookOpenCheck className="size-5 text-[#ffb59f]" strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[1.35rem] font-extrabold tracking-tight text-[#1f2a5a] dark:text-[#eef0fb]">
          Learn<span className="text-[#ff7a59]">Nest</span>
        </span>
        {!compact && (
          <span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#8a8aa3] dark:text-[#a6acc9]">
            learn together
          </span>
        )}
      </span>
    </Link>
  );
}

export default Logo;
