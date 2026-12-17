import { lecturerData } from '../data/lecturerData';
import { getIcon } from '../utils/iconMap';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

export default function Achievements() {
  const { achievements } = lecturerData;
  const items = achievements.items || [];

  return (
    <section
      id="achievements"
      aria-labelledby="achievements-title"
      className="relative bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <Reveal>
          <SectionHeader
            id="achievements-title"
            index="07"
            eyebrow="Achievements & Awards"
            title="Recognition, funding, and academic leadership"
            description={achievements.intro}
          />
        </Reveal>

        {items.length > 0 ? (
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {items.map((item, index) => {
              const Icon = getIcon(item.icon, getIcon('award'));
              return (
                <Reveal
                  key={`${item.title}-${index}`}
                  delay={Math.min((index % 3) * 80, 160)}
                  className="h-full"
                >
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold-300 hover:shadow-card sm:p-7">
                    <span
                      aria-hidden="true"
                      className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gold-50 transition-transform duration-500 group-hover:scale-110"
                    />

                    <div className="relative flex items-start justify-between gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-800 text-gold-300 transition-colors duration-300 group-hover:bg-royal-600 group-hover:text-white">
                        <Icon size={21} aria-hidden="true" />
                      </span>
                      <span className="font-display text-[1.3rem] font-semibold leading-none text-navy-800/85">
                        <span className="sr-only">Year: </span>
                        {item.year}
                      </span>
                    </div>

                    <p className="relative mt-6 font-sans text-[0.65rem] font-semibold uppercase tracking-[0.17em] text-gold-700">
                      {item.category}
                    </p>
                    <h3 className="relative mt-2 font-display text-[1.35rem] font-semibold leading-snug text-navy-800">
                      {item.title}
                    </h3>
                    {item.awardingBody ? (
                      <p className="relative mt-1.5 text-sm font-medium text-royal-700">
                        {item.awardingBody}
                      </p>
                    ) : null}
                    {item.description ? (
                      <p className="relative mt-3 text-[0.9375rem] leading-relaxed text-muted">
                        {item.description}
                      </p>
                    ) : null}

                    <div className="relative mt-auto pt-6">
                      <span
                        aria-hidden="true"
                        className="block h-px w-10 bg-gold-500/75 transition-all duration-300 group-hover:w-16"
                      />
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <p className="mt-10 rounded-2xl border border-dashed border-line bg-mist/60 p-6 text-sm text-muted">
            Awards and achievements will be listed here.
          </p>
        )}
      </div>
    </section>
  );
}
