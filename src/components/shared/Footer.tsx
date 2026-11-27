import Link from "next/link";
import { ArrowUpRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { BECOME_INSTRUCTOR_PATH, BRAND, PUBLIC_NAV, SIGN_UP_PATH } from "../../lib/constants";
import { FooterNewsletter } from "./FooterNewsletter";
import { Logo } from "./Logo";

const socialLinks = [
  { label: "Facebook", href: "https://facebook.com", Icon: Facebook },
  { label: "Instagram", href: "https://instagram.com", Icon: Instagram },
  { label: "YouTube", href: "https://youtube.com", Icon: Youtube },
  { label: "LinkedIn", href: "https://linkedin.com", Icon: Linkedin },
];

export function Footer() {
  return (
    <footer className="bg-[var(--ml-navy)] text-white">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.25fr_0.8fr_1fr_1.15fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/55">{BRAND.tagline}</p>
            <div className="mt-6 flex items-center gap-2">
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid size-9 place-items-center rounded-[4px] border border-white/15 text-white/70 transition hover:border-[var(--ml-accent)] hover:bg-[var(--ml-accent)] hover:text-white"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-white">Explore</h3>
            <ul className="mt-5 space-y-3">
              {PUBLIC_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-sm text-white/55 transition hover:text-[var(--ml-accent)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={BECOME_INSTRUCTOR_PATH}
                  className="text-sm text-white/55 transition hover:text-[var(--ml-accent)]"
                >
                  Teach on LearnNest
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-white">
              Have a question?
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-white/55">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--ml-accent)]" />
                <span>{BRAND.location}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-[var(--ml-accent)]" />
                <a
                  href={`tel:${BRAND.phone.replace(/[^+\d]/g, "")}`}
                  className="transition hover:text-white"
                >
                  {BRAND.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-[var(--ml-accent)]" />
                <a href={`mailto:${BRAND.email}`} className="transition hover:text-white">
                  {BRAND.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-white">
              Subscribe us
            </h3>
            <FooterNewsletter />
            <Link
              href={SIGN_UP_PATH}
              className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[var(--ml-accent)] transition hover:gap-2"
            >
              Create a free account <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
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
