import {
  ArrowUpRight,
  CircleCheck,
  FlaskConical,
  Handshake,
  Target,
} from 'lucide-react';
import { lecturerData } from '../data/lecturerData';
import { getIcon } from '../utils/iconMap';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

function getStatusClasses(status = '') {
  const normalized = status.toLowerCase();
  if (normalized.includes('progress') || normalized.includes('ongoing')) {
    return 'bg-royal-50 text-royal-700 border-royal-100';
  }
  if (normalized.includes('planned') || normalized.includes('upcoming')) {
    return 'bg-gold-50 text-gold-700 border-gold-200';
  }
  return 'bg-mist text-muted border-line';
}

export default function Research() {
  const { research } = lecturerData;
  const { interests, projects, objectives, collaboration } = research;

  return (
    <section
      id="research"
      aria-labelledby="research-title"
      className="relative bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <Reveal>
          <SectionHeader
            id="research-title"
            index="03"
            eyebrow="Research Interests"
            title="Questions that drive scholarly inquiry"
            description={research.intro}
          />
        </Reveal>

        {/* Research interest cards */}
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:gap-6">
          {interests.map((item, index) => {
            const Icon = getIcon(item.icon, getIcon('microscope'));
            return (
              <Reveal key={`${item.title}-${index}`} delay={(index % 2) * 80}>
                <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold-300 hover:shadow-card sm:p-7">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-6 top-4 font-display text-[3.5rem] font-semibold leading-none text-navy-800/[0.055] transition-colors duration-300 group-hover:text-gold-500/20"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <div className="relative flex flex-wrap items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal-50 text-royal-700 transition-colors duration-300 group-hover:bg-navy-800 group-hover:text-gold-300">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    {item.tag ? (
                      <span className="rounded-full border border-gold-200/80 bg-gold-50 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.13em] text-gold-700">
                        {item.tag}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="relative mt-6 font-display text-[1.4rem] font-semibold leading-snug text-navy-800">
                    {item.title}
                  </h3>
                  <p className="relative mt-3 text-[0.95rem] leading-relaxed text-muted">
                    {item.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Research in progress board */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Current projects */}
          <Reveal className="lg:col-span-7">
            <div className="flex h-full flex-col rounded-2xl border border-line bg-mist/70 p-6 sm:p-8">
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-800 text-gold-300">
                  <FlaskConical size={19} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-[1.4rem] font-semibold leading-tight text-navy-800">
                    Current Research Projects
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">
                    Work currently in development and planned
                  </p>
                </div>
              </div>

              {projects.length > 0 ? (
                <ul className="mt-6 flex flex-1 flex-col gap-3">
                  {projects.map((project, index) => (
                    <li
                      key={`${project.title}-${index}`}
                      className="flex items-start gap-3.5 rounded-xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(20,43,74,0.03)] sm:p-5"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-royal-50 font-sans text-xs font-semibold tabular-nums text-royal-700">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h4 className="font-display text-[1.075rem] font-semibold leading-snug text-navy-800">
                            {project.title}
                          </h4>
                          {project.status ? (
                            <span
                              className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.09em] ${getStatusClasses(project.status)}`}
                            >
                              {project.status}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                          {project.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-6 flex-1 text-sm text-muted">
                  Current projects will be listed here.
                </p>
              )}
            </div>
          </Reveal>

          {/* Objectives + collaboration */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <Reveal delay={80}>
              <div className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-7">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-700">
                    <Target size={19} aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-[1.4rem] font-semibold leading-tight text-navy-800">
                    Research Objectives
                  </h3>
                </div>

                <ul className="mt-5 space-y-3.5">
                  {objectives.map((objective, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm leading-relaxed text-muted"
                    >
                      <CircleCheck
                        size={17}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-royal-600"
                      />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={140} className="flex-1">
              <div className="section-dark relative flex h-full flex-col overflow-hidden rounded-2xl bg-navy-800 p-6 text-white shadow-card sm:p-7">
                <div
                  aria-hidden="true"
                  className="bg-blueprint absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom_left,black,transparent_70%)]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-12 -top-16 h-48 w-48 rounded-full border border-gold-400/20"
                />

                <div className="relative flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold-400/30 bg-gold-400/10 text-gold-300">
                    <Handshake size={19} aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-[1.4rem] font-semibold leading-tight text-white">
                    Collaboration Interests
                  </h3>
                </div>

                <p className="relative mt-4 text-sm leading-relaxed text-royal-100/80">
                  {collaboration.text}
                </p>

                {collaboration.areas?.length ? (
                  <ul className="relative mt-5 flex flex-wrap gap-2">
                    {collaboration.areas.map((area) => (
                      <li
                        key={area}
                        className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[0.6875rem] font-medium tracking-wide text-royal-100"
                      >
                        {area}
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="relative mt-auto pt-6">
                  <a
                    href="#contact"
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-gold-300 transition-colors hover:text-gold-200"
                  >
                    Discuss a collaboration
                    <ArrowUpRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
