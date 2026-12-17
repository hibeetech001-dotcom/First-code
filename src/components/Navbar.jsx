import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Download, Menu, X } from 'lucide-react';
import { lecturerData } from '../data/lecturerData';
import { navItems, navSectionIds } from '../data/navigation';
import { useActiveSection } from '../hooks/useActiveSection';
import { useScrolled } from '../hooks/useScrolled';
import { isUsableAssetUrl } from '../utils/helpers';

export default function Navbar() {
  const { personal } = lecturerData;
  const [open, setOpen] = useState(false);
  const activeSection = useActiveSection(navSectionIds);
  const scrolled = useScrolled(10);

  const headerRef = useRef(null);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);

  /* Lock the page behind the mobile menu, move focus into the panel,
     trap Tab inside the header, and close on Escape or desktop resize. */
  useEffect(() => {
    if (!open) return undefined;

    const main = document.getElementById('main-content');
    const footer = document.getElementById('site-footer');
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    main?.setAttribute('inert', '');
    footer?.setAttribute('inert', '');

    const focusTimer = window.setTimeout(() => {
      const firstLink = panelRef.current?.querySelector('a[href], button');
      firstLink?.focus();
    }, 40);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab' || !headerRef.current) return;

      const focusable = Array.from(
        headerRef.current.querySelectorAll(
          'a[href], button:not([disabled])',
        ),
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const handleDesktop = (event) => {
      if (event.matches) setOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    desktopQuery.addEventListener('change', handleDesktop);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      desktopQuery.removeEventListener('change', handleDesktop);
      document.body.style.overflow = previousOverflow;
      main?.removeAttribute('inert');
      footer?.removeAttribute('inert');
    };
  }, [open]);

  const closeMenu = () => setOpen(false);
  const hasCv = isUsableAssetUrl(personal.cvFile);

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || open
          ? 'border-line/80 bg-white/95 shadow-[0_6px_28px_-20px_rgba(20,43,74,0.4)] backdrop-blur-md'
          : 'border-transparent bg-white/90 backdrop-blur-sm'
      }`}
    >
      <div className="container-page flex h-[72px] items-center justify-between gap-4 lg:h-20">
        {/* Brand */}
        <a
          href="#home"
          onClick={closeMenu}
          className="group flex min-w-0 items-center gap-3 rounded-lg"
          aria-label={`${personal.fullName} — go to home`}
        >
          <span
            aria-hidden="true"
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-800 font-display text-[1.05rem] font-bold tracking-tight text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition-colors duration-300 group-hover:bg-navy-700"
          >
            {personal.initials}
            <span className="absolute inset-x-2.5 bottom-1.5 h-px bg-gold-400" />
          </span>
          <span className="min-w-0">
            <span className="block max-w-[9.5rem] truncate font-display text-[1.12rem] font-semibold leading-tight tracking-[-0.01em] text-navy-800 sm:max-w-[15rem] xl:max-w-none">
              {personal.fullName}
            </span>
            <span className="mt-1 hidden text-[0.625rem] font-semibold uppercase tracking-[0.17em] text-muted/90 sm:block">
              {personal.academicTitle}
            </span>
          </span>
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    className={`group relative block rounded-md px-2.5 py-2 text-[0.875rem] font-medium transition-colors duration-200 xl:px-3.5 ${
                      isActive
                        ? 'text-navy-800'
                        : 'text-muted hover:text-navy-800'
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-2.5 bottom-0.5 h-[2px] origin-left rounded-full bg-gold-500 transition-transform duration-300 xl:inset-x-3.5 ${
                        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile menu toggle */}
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-navy-800 transition-colors duration-200 hover:border-navy-800/25 hover:bg-mist lg:hidden"
        >
          {open ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile navigation panel */}
      {open ? (
        <div
          ref={panelRef}
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="mobile-panel absolute inset-x-0 top-full z-40 h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain border-t border-line bg-white lg:hidden"
        >
          <div className="container-page flex min-h-full flex-col py-6">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-gold-700">
              Navigate
            </p>

            <nav aria-label="Mobile" className="mt-3">
              <ul className="flex flex-col">
                {navItems.map((item, index) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id} className="border-b border-line/80">
                      <a
                        href={`#${item.id}`}
                        onClick={closeMenu}
                        aria-current={isActive ? 'location' : undefined}
                        className={`group flex items-center justify-between py-4 transition-colors ${
                          isActive ? 'text-navy-800' : 'text-ink/75 hover:text-navy-800'
                        }`}
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="w-5 text-xs font-semibold tabular-nums tracking-[0.12em] text-gold-700">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="font-display text-[1.5rem] font-medium leading-none">
                            {item.label}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={19}
                          aria-hidden="true"
                          className="text-muted/50 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-600"
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-auto pt-8">
              {hasCv ? (
                <a
                  href={personal.cvFile}
                  download={personal.cvFileName}
                  onClick={closeMenu}
                  className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-navy-800 px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
                >
                  <Download size={17} aria-hidden="true" />
                  Download Academic CV
                </a>
              ) : null}
              <p className="mt-4 text-center text-xs leading-relaxed text-muted">
                {personal.department} · {personal.university}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
