import {
  BookOpen,
  Briefcase,
  CalendarDays,
  Landmark,
  Microscope,
  Quote,
} from 'lucide-react';
import { lecturerData } from '../data/lecturerData';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

const infoItems = [
  {
    label: 'Current Position',
    key: 'academicTitle',
    icon: Briefcase,
  },
  {
    label: 'Institution',
    key: 'university',
    icon: Landmark,
  },
  {
    label: 'Department',
    key: 'department',
    icon: BookOpen,
  },
  {
    label: 'Years of Experience',
    key: 'yearsOfExperience',
    icon: CalendarDays,
    format: (value) => (value ? `${value} years` : ''),
  },
  {
    label: 'Research Specialization',
    key: 'researchSpecialization',
    icon: Microscope,
    wide: true,
  },
];

export default function About() {
  const { personal, about } = lecturerData;
  const isPlaceholderVisual = personal.aboutImage.includes('placeholder');

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <Reveal>
          <SectionHeader
            id="about-title"
            index="01"
            eyebrow="About"
            title="A scholar committed to teaching, inquiry, and service"
          />
        </Reveal>

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Visual + snapshot */}
          <Reveal className="lg:col-span-5">
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -left-4 -top-4 h-28 w-28 rounded-tl-[1.5rem] border-l-2 border-t-2 border-gold-500/70"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-5 -right-5 -z-10 h-48 w-48 rounded-[1.75rem] bg-gold-100"
              />

              <figure className="relative overflow-hidden rounded-2xl border border-line bg-mist shadow-card">
                <div className="aspect-[4/5]">
                  <img
                    src={personal.aboutImage}
                    alt={personal.aboutImageAlt}
                    width="900"
                    height="1125"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                {isPlaceholderVisual ? (
                  <figcaption className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/90 px-3 py-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-navy-800 shadow-soft backdrop-blur-sm">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold-500" />
                    Academic visual placeholder
                  </figcaption>
                ) : null}
              </figure>
            </div>

            {/* Professional snapshot */}
            <div className="mt-10 overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
              <div className="flex items-center justify-between border-b border-line bg-mist/70 px-5 py-3.5">
                <h3 className="font-sans text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-700">
                  Professional Snapshot
                </h3>
                <span
                  aria-hidden="true"
                  className="font-display text-sm italic text-muted/60"
                >
                  At a glance
                </span>
              </div>

              <dl className="divide-y divide-line/80 px-5">
                {infoItems.map(({ label, key, icon: Icon, format, wide }) => {
                  const raw = personal[key] ?? '';
                  const value = format ? format(raw) : raw;
                  if (!value) return null;

                  return (
                    <div
                      key={label}
                      className={`flex items-start gap-3.5 py-3.5 ${
                        wide ? 'sm:items-center' : ''
                      }`}
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-800/[0.06] text-navy-700">
                        <Icon size={15} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-4">
                        <dt className="text-xs font-medium text-muted">{label}</dt>
                        <dd
                          className={`mt-0.5 text-sm font-semibold leading-snug text-navy-800 sm:mt-0 sm:text-right ${
                            wide ? 'sm:max-w-[16rem]' : ''
                          }`}
                        >
                          {value}
                        </dd>
                      </div>
                    </div>
                  );
                })}
              </dl>
            </div>
          </Reveal>

          {/* Biography */}
          <Reveal delay={100} className="lg:col-span-7 lg:self-center">
            <p className="font-sans text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-royal-700">
              Professional Biography
            </p>

            <div className="mt-5 space-y-5 text-[1.0125rem] leading-[1.85] text-muted">
              {about.bio.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === 0
                      ? 'text-[1.075rem] leading-[1.85] text-ink/90'
                      : undefined
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Expertise */}
            <div className="mt-9">
              <h3 className="font-sans text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-gold-700">
                Areas of Expertise
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {about.expertise.map((area) => (
                  <li
                    key={area}
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-mist/80 px-4 py-2 text-[0.8125rem] font-medium text-navy-800"
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold-500" />
                    {area}
                  </li>
                ))}
              </ul>
            </div>

            {/* Academic philosophy */}
            <figure className="relative mt-10 overflow-hidden rounded-2xl border border-line bg-mist/70 py-6 pl-7 pr-6 sm:py-7 sm:pl-9 sm:pr-8">
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1 bg-gold-500"
              />
              <Quote size={26} aria-hidden="true" className="text-gold-600/70" />
              <blockquote className="mt-3 font-display text-[1.2rem] italic leading-[1.65] text-navy-800 sm:text-[1.3125rem]">
                “{about.philosophy}”
              </blockquote>
              <figcaption className="mt-4 font-sans text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-muted">
                Academic Philosophy
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
