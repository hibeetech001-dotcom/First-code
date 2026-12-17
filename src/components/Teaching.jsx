import { lecturerData } from '../data/lecturerData';
import { getIcon } from '../utils/iconMap';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

export default function Teaching() {
  const { teaching } = lecturerData;

  return (
    <section
      id="teaching"
      aria-labelledby="teaching-title"
      className="relative border-y border-line/70 bg-mist py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <Reveal>
          <SectionHeader
            id="teaching-title"
            index="02"
            eyebrow="Teaching & Expertise"
            title="Courses that connect theory, method, and practice"
            description={teaching.intro}
          />
        </Reveal>

        {/* Courses */}
        {teaching.courses.length > 0 ? (
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:gap-6">
            {teaching.courses.map((course, index) => {
              const Icon = getIcon(course.icon, getIcon('book-open'));
              return (
                <Reveal key={`${course.code}-${index}`} delay={(index % 2) * 80}>
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-royal-200 hover:shadow-card sm:p-7">
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gold-500 transition-transform duration-300 group-hover:scale-x-100"
                    />

                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-800 text-gold-300 transition-colors duration-300 group-hover:bg-royal-600 group-hover:text-white">
                        <Icon size={21} aria-hidden="true" />
                      </span>
                      <span className="rounded-full border border-line bg-mist px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.09em] text-muted">
                        {course.level}
                      </span>
                    </div>

                    <p className="mt-6 font-sans text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-royal-700">
                      {course.code}
                    </p>
                    <h3 className="mt-2 font-display text-[1.4rem] font-semibold leading-snug text-navy-800">
                      {course.title}
                    </h3>
                    <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
                      {course.description}
                    </p>

                    {course.topics?.length ? (
                      <div className="mt-auto pt-6">
                        <p className="font-sans text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-muted/80">
                          Key topics
                        </p>
                        <ul className="mt-2.5 flex flex-wrap gap-1.5">
                          {course.topics.map((topic) => (
                            <li
                              key={topic}
                              className="rounded-md bg-mist px-2.5 py-1 text-[0.6875rem] font-medium tracking-wide text-navy-700"
                            >
                              {topic}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </article>
                </Reveal>
              );
            })}
          </div>
        ) : null}

        {/* Teaching approach */}
        {teaching.approach?.length ? (
          <Reveal delay={120} className="mt-8">
            <div className="section-dark relative overflow-hidden rounded-2xl bg-navy-800 px-6 py-8 text-white shadow-card sm:px-8 lg:px-10 lg:py-9">
              <div
                aria-hidden="true"
                className="bg-blueprint absolute inset-0 opacity-50 [mask-image:linear-gradient(to_right,black,transparent_75%)]"
              />
              <div
                aria-hidden="true"
                className="absolute -right-20 -top-24 h-64 w-64 rounded-full border border-gold-400/20"
              />
              <div
                aria-hidden="true"
                className="absolute -right-8 -top-12 h-44 w-44 rounded-full border border-white/10"
              />

              <div className="relative">
                <p className="font-sans text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-300">
                  Teaching Approach
                </p>
                <h3 className="mt-3 max-w-2xl font-display text-[1.65rem] font-medium leading-snug text-white sm:text-[1.85rem]">
                  {teaching.approachIntro}
                </h3>

                <div className="mt-8 grid gap-7 border-t border-white/10 pt-8 md:grid-cols-3 md:gap-8">
                  {teaching.approach.map((item, index) => {
                    const Icon = getIcon(item.icon, getIcon('lightbulb'));
                    return (
                      <div
                        key={item.title}
                        className={
                          index > 0
                            ? 'md:border-l md:border-white/10 md:pl-8'
                            : undefined
                        }
                      >
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gold-400/30 bg-gold-400/10 text-gold-300">
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <h4 className="mt-4 font-display text-[1.15rem] font-semibold text-white">
                          {item.title}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-royal-100/75">
                          {item.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
