import { ArrowDown, ArrowUpRight, Download, GraduationCap, Landmark, BookOpen } from 'lucide-react';
import { lecturerData } from '../data/lecturerData';
import { isUsableAssetUrl } from '../utils/helpers';
import Reveal from './Reveal';

export default function Hero() {
  const { personal, hero } = lecturerData;
  const hasCv = isUsableAssetUrl(personal.cvFile);
  const isPlaceholderPortrait = personal.profileImage.includes('placeholder');

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="section-dark relative isolate overflow-hidden bg-navy-900 text-white"
    >
      {/* Background layers */}
      <div aria-hidden="true" className="hero-glow absolute inset-0" />
      <div
        aria-hidden="true"
        className="bg-blueprint absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-24 hidden h-[36rem] w-[36rem] rounded-full border border-white/[0.07] lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-44 hidden h-[26rem] w-[26rem] rounded-full border border-gold-400/15 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[6%] hidden w-px bg-gradient-to-b from-transparent via-white/[0.07] to-transparent xl:block"
      />

      <div className="container-page relative py-16 sm:py-20 lg:py-24 xl:py-28">
        <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
          {/* Text column */}
          <div className="lg:col-span-7">
            <Reveal className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-9 bg-gold-400" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
                {hero.eyebrow}
              </span>
            </Reveal>

            <Reveal
              as="h1"
              id="hero-title"
              delay={70}
              className="mt-6 font-display text-[2.85rem] font-semibold leading-[1.04] tracking-[-0.025em] text-white sm:text-[3.75rem] lg:text-[4.1rem] xl:text-[4.75rem]"
            >
              {personal.fullName}
            </Reveal>

            <Reveal
              delay={130}
              className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2"
            >
              <span className="font-display text-[1.35rem] italic leading-snug text-gold-300 sm:text-[1.5rem]">
                {personal.academicTitle}
              </span>
              <span
                aria-hidden="true"
                className="hidden h-1 w-1 rounded-full bg-gold-400/80 sm:block"
              />
              <span className="text-sm font-medium tracking-[0.01em] text-royal-100/85 sm:text-[0.95rem]">
                {personal.roleSummary}
              </span>
            </Reveal>

            <Reveal
              as="p"
              delay={190}
              className="mt-7 max-w-[37rem] text-[1.02rem] leading-[1.8] text-royal-100/85 sm:text-[1.075rem]"
            >
              {hero.intro}
            </Reveal>

            <Reveal
              delay={250}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
            >
              <a
                href="#about"
                className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-gold-400 px-6 text-sm font-semibold text-navy-900 shadow-[0_16px_32px_-16px_rgba(197,161,90,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold-300"
              >
                View My Profile
                <ArrowDown
                  size={17}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-y-0.5"
                />
              </a>

              {hasCv ? (
                <a
                  href={personal.cvFile}
                  download={personal.cvFileName}
                  className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl border border-white/20 bg-white/[0.06] px-6 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/[0.12]"
                >
                  <Download size={17} aria-hidden="true" />
                  Download Academic CV
                </a>
              ) : null}

              <a
                href="#contact"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white/90 transition-colors duration-200 hover:text-gold-300"
              >
                Contact Me
                <ArrowUpRight
                  size={17}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </Reveal>

            <Reveal
              delay={320}
              className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-2.5 border-t border-white/10 pt-5 text-[0.8125rem] text-royal-100/70"
            >
              <span className="inline-flex items-center gap-2">
                <BookOpen size={15} aria-hidden="true" className="text-gold-400" />
                {personal.department}
              </span>
              <span className="inline-flex items-center gap-2">
                <Landmark size={15} aria-hidden="true" className="text-gold-400" />
                {personal.university}
              </span>
            </Reveal>
          </div>

          {/* Portrait column */}
          <div className="lg:col-span-5">
            <Reveal delay={170} className="relative mx-auto w-full max-w-[22rem] sm:max-w-[25rem] lg:max-w-[26.5rem]">
              {/* Offset gold outline */}
              <div
                aria-hidden="true"
                className="absolute -inset-2.5 rounded-t-[13.5rem] rounded-b-[2rem] border border-gold-400/35 sm:-inset-3.5"
              />
              <div
                aria-hidden="true"
                className="absolute -right-5 -top-5 hidden h-28 w-28 rounded-tr-[2.25rem] border-r-2 border-t-2 border-gold-400/70 sm:block"
              />

              <figure className="relative">
                <div className="relative overflow-hidden rounded-t-[13rem] rounded-b-[1.75rem] border border-white/15 bg-navy-700 shadow-[0_44px_88px_-34px_rgba(0,0,0,0.7)]">
                  <div className="aspect-[4/5]">
                    <img
                      src={personal.profileImage}
                      alt={personal.profileImageAlt}
                      width="800"
                      height="1000"
                      fetchPriority="high"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-navy-950/80 via-navy-950/20 to-transparent"
                  />

                  {isPlaceholderPortrait ? (
                    <span className="absolute left-1/2 top-16 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-navy-950/50 px-3 py-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.15em] text-white/90 backdrop-blur-md">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold-400" />
                      Placeholder portrait
                    </span>
                  ) : null}

                  <span
                    aria-hidden="true"
                    className="absolute bottom-5 right-6 font-display text-[2rem] italic leading-none text-white/80"
                  >
                    {personal.initials}
                  </span>
                </div>

                {/* Floating academic card */}
                <figcaption className="absolute -bottom-7 left-4 right-4 rounded-2xl border border-white/70 bg-white p-4 shadow-[0_26px_54px_-22px_rgba(0,0,0,0.55)] sm:-left-6 sm:right-auto sm:w-[17.5rem]">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-800 text-gold-300">
                      <GraduationCap size={19} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-gold-700">
                        Academic Profile
                      </p>
                      <p className="mt-1 truncate font-display text-[1.05rem] font-semibold leading-snug text-navy-800">
                        {personal.department}
                      </p>
                      <p className="truncate text-xs leading-relaxed text-muted">
                        {personal.university}
                      </p>
                    </div>
                  </div>
                </figcaption>
              </figure>

              <div
                aria-hidden="true"
                className="absolute -bottom-8 -right-6 -z-10 hidden h-44 w-44 rounded-full bg-royal-600/30 blur-3xl sm:block"
              />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
