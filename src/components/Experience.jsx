import { Landmark } from 'lucide-react';
import { lecturerData } from '../data/lecturerData';
import { isNonEmpty } from '../utils/helpers';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

function formatPeriod(start, end) {
  const hasStart = isNonEmpty(start);
  const hasEnd = isNonEmpty(end);
  if (hasStart && hasEnd) return `${start.trim()} – ${end.trim()}`;
  return hasStart ? start.trim() : end?.trim() || '';
}

export default function Experience() {
  const { experience } = lecturerData;
  const items = experience.items || [];

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="relative bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <Reveal>
          <SectionHeader
            id="experience-title"
            index="05"
            eyebrow="Academic Experience"
            title="A trajectory of teaching, research, and service"
            description={experience.intro}
          />
        </Reveal>

        {items.length > 0 ? (
          <ol className="mx-auto mt-14 max-w-5xl">
            {items.map((item, index) => {
              const isLast = index === items.length - 1;
              const period = formatPeriod(item.start, item.end);
              const isCurrent =
                isNonEmpty(item.end) && item.end.trim().toLowerCase() === 'present';

              return (
                <Reveal
                  as="li"
                  key={`${item.position}-${item.institution}-${index}`}
                  delay={Math.min(index * 70, 210)}
                  className="relative grid gap-4 pb-10 pl-9 last:pb-0 lg:grid-cols-[10.5rem_1fr] lg:gap-10 lg:pl-0"
                >
                  {/* Connector + marker */}
                  {!isLast ? (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-2 left-[7px] top-5 w-px bg-line lg:left-[11.75rem] lg:-translate-x-1/2"
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-1.5 z-10 h-4 w-4 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(197,161,90,0.55)] lg:left-[11.75rem] lg:-translate-x-1/2 ${
                      isCurrent ? 'bg-navy-800' : 'bg-gold-500'
                    }`}
                  />

                  {/* Date + type */}
                  <div className="pt-0.5 lg:pt-1.5 lg:text-right">
                    {period ? (
                      <p className="font-display text-[1.3rem] font-semibold leading-tight text-navy-800">
                        {period}
                      </p>
                    ) : null}
                    {isNonEmpty(item.type) ? (
                      <p className="mt-2 font-sans text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-gold-700">
                        {item.type}
                      </p>
                    ) : null}
                  </div>

                  {/* Detail card */}
                  <article className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all duration-300 hover:border-royal-200 hover:shadow-card sm:p-7">
                    <h3 className="font-display text-[1.4rem] font-semibold leading-snug text-navy-800 sm:text-[1.5rem]">
                      {item.position}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium">
                      {isNonEmpty(item.institution) ? (
                        <span className="inline-flex items-center gap-1.5 text-royal-700">
                          <Landmark size={15} aria-hidden="true" />
                          {item.institution}
                        </span>
                      ) : null}
                      {isNonEmpty(item.department) ? (
                        <>
                          <span
                            aria-hidden="true"
                            className="h-1 w-1 rounded-full bg-muted/40"
                          />
                          <span className="text-muted">{item.department}</span>
                        </>
                      ) : null}
                    </div>

                    {item.responsibilities?.length ? (
                      <ul className="mt-5 space-y-2.5 border-t border-line/80 pt-4">
                        {item.responsibilities.map((responsibility, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-muted"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500"
                            />
                            <span>{responsibility}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </article>
                </Reveal>
              );
            })}
          </ol>
        ) : null}
      </div>
    </section>
  );
}
