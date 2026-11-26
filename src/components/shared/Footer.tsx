import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { BECOME_INSTRUCTOR_PATH, BRAND, PUBLIC_NAV } from "../../lib/constants";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-[var(--ml-border)] bg-[var(--ml-surface)]">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-7 text-[var(--ml-muted)]">
              {BRAND.tagline} Real people, practical lessons, and a warm little corner of the
              internet for curious minds.
            </p>
            <a
              href={`mailto:${BRAND.email}`}
              aria-label="LearnNest on X"
              className="mt-6 inline-grid size-10 place-items-center rounded-2xl border border-[var(--ml-border)] text-lg font-black text-[var(--ml-ink)] transition hover:border-[#ff7a59] hover:text-[#ff7a59]"
            >
              𝕏
            </a>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-[var(--ml-ink)]">Explore</h3>
            <ul className="mt-5 space-y-3">
              {PUBLIC_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-sm text-[var(--ml-muted)] transition hover:text-[#ff7a59]"
                  >
                    {item.label}
                    <ArrowUpRight className="size-3 opacity-0 transition group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={BECOME_INSTRUCTOR_PATH}
                  className="text-sm text-[var(--ml-muted)] transition hover:text-[#ff7a59]"
                >
                  Teach on LearnNest
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-[var(--ml-ink)]">Say hello</h3>
            <ul className="mt-5 space-y-4 text-sm text-[var(--ml-muted)]">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-[#ff7a59]" />
                <a href={`mailto:${BRAND.email}`} className="hover:text-[var(--ml-ink)]">
                  {BRAND.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-[#ff7a59]" />
                <a href={`tel:${BRAND.phone}`} className="hover:text-[var(--ml-ink)]">
                  {BRAND.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#ff7a59]" />
                <span>{BRAND.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-[var(--ml-border)] pt-6 text-xs text-[var(--ml-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. Made for learners, by learners.
          </p>
          <p>Learn a little. Build a lot.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
