import { BadgeCheck, GraduationCap, Landmark, PenLine } from 'lucide-react';
import { lecturerData } from '../data/lecturerData';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

export default function Qualifications() {
  const { qualifications } = lecturerData;
  const degrees = qualifications.degrees || [];
  const certifications = qualifications.certifications || [];
  const training = qualifications.training || [];

  return (
    <section
      id="qualifications"
      aria-labelledby="qualifications-title"
      className="relative border-y border-line/70 bg-mist py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <Reveal>
          <SectionHeader
            id="qualifications-title"
            index="06"
            eyebrow="Qualifications & Certifications"
            title="Academic foundation and continuing development"
            description={qualifications.intro}
          />
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          {/* Degrees */}
          <div className="lg:col-span-7">
            <Reveal>
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-gold-600" aria-hidden="true" />
                <h3 className="font-sans text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-gold-700">
                  Academic Degrees
                </h3>
              </div>
            </Reveal>

            {degrees.length > 0 ? (
              <ol className="mt-5 space-y-4">
                {degrees.map((item, index) => (
                  <Reveal
                    as="li"
                    key={`${item.degree}-${item.institution}-${index}`}
                    delay={Math.min(index * 70, 140)}
                  >
                    <article className="group flex gap-5 rounded-2xl border border-line bg-white p-5 shadow-soft transition-all duration-300 hover:border-royal-200 hover:shadow-card sm:p-7">
                      <div className="flex flex-col items-center">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-800 text-gold-300 transition-colors duration-300 group-hover:bg-royal-600 group-hover:text-white">
                          <GraduationCap size={21} aria-hidden="true" />
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <span className="inline-flex items-center rounded-full border border-gold-200 bg-gold-50 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-gold-700">
                            Degree {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="font-display text-[1.35rem] font-semibold leading-none text-navy-800">
                            <span className="sr-only">Year obtained: </span>
                            {item.year}
                          </span>
                        </div>

                        <h4 className="mt-3 font-display text-[1.4rem] font-semibold leading-snug text-navy-800">
                          {item.degree}
                        </h4>
                        {item.field ? (
                          <p className="mt-1 text-sm font-semibold text-royal-700">
                            {item.field}
                          </p>
                        ) : null}
                        {item.institution ? (
                          <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                            <Landmark
                              size={14}
                              aria-hidden="true"
                              className="shrink-0 text-gold-600"
                            />
                            <span>{item.institution}</span>
                          </p>
                        ) : null}
                        {item.details ? (
                          <p className="mt-3 border-t border-line/80 pt-3 text-sm leading-relaxed text-muted">
                            {item.details}
                          </p>
                        ) : null}
                      </div>
                    </article>
                  </Reveal>
                ))}
              </ol>
            ) : (
              <p className="mt-5 rounded-2xl border border-dashed border-line bg-white/70 p-6 text-sm text-muted">
                Academic degrees will be listed here.
              </p>
            )}
          </div>

          {/* Certifications + training */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <Reveal delay={90}>
              <div className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-7">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-700">
                    <BadgeCheck size={20} aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-[1.4rem] font-semibold leading-tight text-navy-800">
                    Professional Certifications
                  </h3>
                </div>

                {certifications.length > 0 ? (
                  <ul className="mt-5 divide-y divide-line/80">
                    {certifications.map((item, index) => (
                      <li
                        key={`${item.title}-${index}`}
                        className={`flex items-start gap-3.5 ${index === 0 ? 'pb-4' : 'py-4 last:pb-0'}`}
                      >
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-mist text-navy-700">
                          <BadgeCheck size={16} aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-sans text-[0.9375rem] font-semibold leading-snug text-navy-800">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed text-muted">
                            {[item.issuer, item.year]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-5 text-sm text-muted">
                    Professional certifications will be listed here.
                  </p>
                )}
              </div>
            </Reveal>

            <Reveal delay={150} className="flex-1">
              <div className="section-dark relative flex h-full flex-col overflow-hidden rounded-2xl bg-navy-800 p-6 text-white shadow-card sm:p-7">
                <div
                  aria-hidden="true"
                  className="bg-blueprint absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom_left,black,transparent_70%)]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-14 -top-16 h-48 w-48 rounded-full border border-gold-400/20"
                />

                <div className="relative flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold-400/30 bg-gold-400/10 text-gold-300">
                    <PenLine size={19} aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-[1.4rem] font-semibold leading-tight text-white">
                    Training & Workshops
                  </h3>
                </div>

                {training.length > 0 ? (
                  <ul className="relative mt-5 flex flex-1 flex-col divide-y divide-white/10">
                    {training.map((item, index) => (
                      <li
                        key={`${item.title}-${index}`}
                        className={`flex items-start gap-3.5 ${index === 0 ? 'pb-4' : 'py-4 last:pb-0'}`}
                      >
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-gold-300">
                          <PenLine size={15} aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-sans text-[0.9375rem] font-semibold leading-snug text-white">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed text-royal-100/70">
                            {[item.provider, item.year]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="relative mt-5 text-sm text-royal-100/75">
                    Workshops and professional training will be listed here.
                  </p>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
