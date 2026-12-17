import { ArrowUpRight, Globe, Landmark } from 'lucide-react';
import { lecturerData } from '../data/lecturerData';
import { isNonEmpty, isValidHttpUrl } from '../utils/helpers';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

const platformStyles = {
  'google-scholar': {
    mark: 'GS',
    tile: 'bg-royal-600 text-white',
  },
  orcid: {
    mark: 'iD',
    tile: 'bg-[#A6CE39] text-navy-900',
  },
  researchgate: {
    mark: 'RG',
    tile: 'bg-[#007F77] text-white',
  },
  linkedin: {
    mark: 'in',
    tile: 'bg-[#0A66C2] text-white',
  },
  academia: {
    mark: 'A',
    tile: 'bg-[#1F3A5F] text-white',
  },
  institution: {
    icon: Landmark,
    tile: 'bg-navy-800 text-gold-300',
  },
};

function ProfileMark({ id, name }) {
  const style = platformStyles[id];

  if (style?.icon) {
    const Icon = style.icon;
    return (
      <span
        aria-hidden="true"
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${style.tile}`}
      >
        <Icon size={21} />
      </span>
    );
  }

  const mark =
    style?.mark ||
    (isNonEmpty(name) ? name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() : '') ||
    null;

  return (
    <span
      aria-hidden="true"
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-sans text-[0.9rem] font-bold tracking-tight ${
        style?.tile || 'bg-navy-800 text-white'
      }`}
    >
      {mark || <Globe size={19} />}
    </span>
  );
}

export default function AcademicProfiles() {
  const { profiles } = lecturerData;

  // Only profiles with a complete, verified http(s) URL are displayed.
  const activeProfiles = (profiles.items || []).filter((profile) =>
    isValidHttpUrl(profile.url),
  );

  return (
    <section
      id="profiles"
      aria-labelledby="profiles-title"
      className="relative bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <Reveal>
          <SectionHeader
            id="profiles-title"
            index="09"
            eyebrow="Professional Profiles"
            title="Connect across academic platforms"
            description={profiles.intro}
          />
        </Reveal>

        {activeProfiles.length > 0 ? (
          <>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {activeProfiles.map((profile, index) => {
                const handle = isNonEmpty(profile.handle)
                  ? profile.handle.trim()
                  : '';
                const showHandle = handle && !/^(ADD_|YOUR_)/i.test(handle);

                return (
                  <Reveal
                    key={profile.id}
                    delay={Math.min((index % 3) * 80, 160)}
                    className="h-full"
                  >
                    <a
                      href={profile.url.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-royal-200 hover:shadow-card"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <ProfileMark id={profile.id} name={profile.name} />
                        <ArrowUpRight
                          size={19}
                          aria-hidden="true"
                          className="text-muted/50 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-royal-600"
                        />
                      </div>

                      <h3 className="mt-5 font-display text-[1.3rem] font-semibold leading-snug text-navy-800">
                        {profile.name}
                      </h3>
                      {showHandle ? (
                        <p className="mt-1 break-all font-mono text-[0.6875rem] tracking-tight text-muted/80">
                          {handle}
                        </p>
                      ) : null}
                      {isNonEmpty(profile.description) ? (
                        <p className="mt-2.5 text-sm leading-relaxed text-muted">
                          {profile.description}
                        </p>
                      ) : null}

                      <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-[0.12em] text-royal-700">
                        Visit profile
                        <span className="sr-only"> (opens in a new tab)</span>
                      </span>
                    </a>
                  </Reveal>
                );
              })}
            </div>

            <p className="mt-6 text-xs text-muted/80">
              All profile links open in a new tab.
            </p>
          </>
        ) : (
          <Reveal delay={90}>
            <div className="mt-10 rounded-2xl border border-dashed border-line bg-mist/50 px-6 py-10 text-center sm:px-10">
              <div
                aria-hidden="true"
                className="flex items-center justify-center gap-2"
              >
                {['GS', 'iD', 'RG', 'in', 'A'].map((mark) => (
                  <span
                    key={mark}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white font-sans text-[0.6875rem] font-bold text-muted/70 shadow-[0_1px_2px_rgba(20,43,74,0.04)]"
                  >
                    {mark}
                  </span>
                ))}
              </div>
              <h3 className="mt-5 font-display text-[1.4rem] font-semibold text-navy-800">
                Verified profiles will appear here
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">
                Platforms are shown only when a complete, verified URL is
                available. Add Google Scholar, ORCID, ResearchGate, LinkedIn,
                Academia.edu, or an institutional profile link in the content
                manager under Professional Profiles.
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
