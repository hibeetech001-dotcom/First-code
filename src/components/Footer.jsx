import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react';
import { lecturerData } from '../data/lecturerData';
import { navItems } from '../data/navigation';
import { isNonEmpty, isValidEmail, isValidHttpUrl } from '../utils/helpers';

export default function Footer() {
  const { personal, profiles, hero } = lecturerData;
  const year = new Date().getFullYear();
  const emailIsValid = isValidEmail(personal.email);

  const socialLinks = [];
  if (isValidHttpUrl(personal.linkedIn)) {
    socialLinks.push({ name: 'LinkedIn', url: personal.linkedIn.trim() });
  }
  for (const profile of profiles.items || []) {
    if (isValidHttpUrl(profile.url)) {
      const url = profile.url.trim();
      if (!socialLinks.some((link) => link.url === url)) {
        socialLinks.push({ name: profile.name, url });
      }
    }
  }

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <footer
      id="site-footer"
      className="site-footer relative overflow-hidden bg-navy-950 text-white"
    >
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-gold-500/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="bg-blueprint pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-24 h-80 w-80 rounded-full border border-white/[0.06]"
      />

      <div className="container-page relative">
        <div className="grid gap-10 py-14 lg:grid-cols-12 lg:gap-8 lg:py-16">
          {/* Brand */}
          <div className="lg:col-span-5">
            <a
              href="#home"
              className="group inline-flex items-center gap-3.5 rounded-xl"
              aria-label={`${personal.fullName} — back to top`}
            >
              <span
                aria-hidden="true"
                className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] font-display text-[1.15rem] font-bold text-white transition-colors group-hover:border-gold-400/40"
              >
                {personal.initials}
                <span className="absolute inset-x-2.5 bottom-1.5 h-px bg-gold-400" />
              </span>
              <span>
                <span className="block font-display text-[1.35rem] font-semibold leading-tight text-white">
                  {personal.fullName}
                </span>
                <span className="mt-1 block font-sans text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-gold-300">
                  {personal.academicTitle}
                </span>
              </span>
            </a>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-royal-100/70">
              {hero.intro}
            </p>

            <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-royal-100/55">
              <span>{personal.department}</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-gold-400/70" />
              <span>{personal.university}</span>
            </p>
          </div>

          {/* Quick links */}
          <nav aria-label="Footer" className="lg:col-span-3">
            <h2 className="font-sans text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-300">
              Explore
            </h2>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="group inline-flex items-center gap-2 rounded text-sm text-royal-100/75 transition-colors hover:text-white"
                  >
                    <span
                      aria-hidden="true"
                      className="h-px w-0 bg-gold-400 transition-all duration-200 group-hover:w-3"
                    />
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact + socials */}
          <div className="lg:col-span-4">
            <h2 className="font-sans text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-300">
              Connect
            </h2>

            <ul className="mt-5 space-y-3 text-sm">
              {isNonEmpty(personal.email) ? (
                <li>
                  {emailIsValid ? (
                    <a
                      href={`mailto:${personal.email.trim()}`}
                      className="inline-flex items-start gap-2 break-all text-royal-100/80 transition-colors hover:text-white"
                    >
                      <Mail
                        size={15}
                        aria-hidden="true"
                        className="mt-1 shrink-0 text-gold-400"
                      />
                      <span>{personal.email.trim()}</span>
                    </a>
                  ) : (
                    <span className="inline-flex items-start gap-2 break-all text-royal-100/80">
                      <Mail
                        size={15}
                        aria-hidden="true"
                        className="mt-1 shrink-0 text-gold-400"
                      />
                      <span>{personal.email.trim()}</span>
                    </span>
                  )}
                </li>
              ) : null}

              <li>
                <a
                  href="#contact"
                  className="group inline-flex items-center gap-2 font-semibold text-white transition-colors hover:text-gold-300"
                >
                  Contact form
                  <ArrowUpRight
                    size={15}
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              </li>
            </ul>

            {socialLinks.length > 0 ? (
              <div className="mt-6">
                <h2 className="font-sans text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-300">
                  Academic Profiles
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {socialLinks.map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 text-xs font-medium text-royal-100/85 transition-colors hover:border-gold-400/50 hover:text-white"
                      >
                        {link.name}
                        <ArrowUpRight size={13} aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-4 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-royal-100/55">
            © {year} {personal.fullName}. All rights reserved.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex h-11 w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 font-sans text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-white/85 transition-colors hover:border-gold-400/50 hover:text-gold-300"
          >
            Back to top
            <ArrowUp
              size={15}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-y-0.5"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
