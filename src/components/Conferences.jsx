import {
  ArrowUpRight,
  Landmark,
  MapPin,
  Mic,
  PenLine,
  Presentation,
  Users,
} from 'lucide-react';
import { lecturerData } from '../data/lecturerData';
import { isNonEmpty, isUsableAssetUrl } from '../utils/helpers';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

function getEventIcon(type = '') {
  const normalized = type.toLowerCase();
  if (normalized.includes('workshop')) return PenLine;
  if (normalized.includes('guest') || normalized.includes('lecture')) return Mic;
  if (normalized.includes('seminar')) return Users;
  return Presentation;
}

function EventMedia({ event, Icon }) {
  const hasImage = isUsableAssetUrl(event.image);

  return (
    <div className="relative aspect-[16/9] overflow-hidden bg-navy-800">
      {hasImage ? (
        <>
          <img
            src={event.image}
            alt={event.imageAlt || `${event.type} photograph: ${event.title}`}
            width="640"
            height="360"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-navy-950/5 to-transparent"
          />
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="bg-blueprint absolute inset-0 opacity-50"
          />
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-16 h-44 w-44 rounded-full border border-gold-400/25"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-royal-600/25 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center text-gold-300"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gold-400/25 bg-gold-400/10">
              <Icon size={28} strokeWidth={1.6} aria-hidden="true" />
            </span>
          </div>
        </>
      )}

      {isNonEmpty(event.year) ? (
        <span className="absolute right-4 top-4 rounded-full border border-white/20 bg-navy-950/50 px-2.5 py-1 text-[0.6875rem] font-semibold tracking-wide text-white backdrop-blur-sm">
          {event.year}
        </span>
      ) : null}

      {isNonEmpty(event.type) ? (
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-navy-950/50 px-3 py-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.13em] text-white backdrop-blur-sm">
          <Icon size={12} aria-hidden="true" className="text-gold-300" />
          {event.type}
        </span>
      ) : null}
    </div>
  );
}

export default function Conferences() {
  const { conferences } = lecturerData;
  const events = conferences.events || [];
  const memberships = conferences.memberships || [];

  return (
    <section
      id="conferences"
      aria-labelledby="conferences-title"
      className="relative border-y border-line/70 bg-mist py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <Reveal>
          <SectionHeader
            id="conferences-title"
            index="08"
            eyebrow="Conferences & Activities"
            title="Sharing research and serving the academic community"
            description={conferences.intro}
          />
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          {/* Events */}
          <div className="lg:col-span-8">
            {events.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {events.map((event, index) => {
                  const Icon = getEventIcon(event.type);
                  return (
                    <Reveal
                      key={`${event.title}-${index}`}
                      delay={Math.min((index % 2) * 80, 160)}
                      className="h-full"
                    >
                      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-royal-200 hover:shadow-card">
                        <EventMedia event={event} Icon={Icon} />

                        <div className="flex flex-1 flex-col p-5 sm:p-6">
                          <h3 className="font-display text-[1.25rem] font-semibold leading-snug text-navy-800">
                            {event.title}
                          </h3>

                          {isNonEmpty(event.role) ? (
                            <p className="mt-2 text-sm font-medium text-royal-700">
                              {event.role}
                            </p>
                          ) : null}

                          {(isNonEmpty(event.host) || isNonEmpty(event.location)) && (
                            <div className="mt-4 space-y-1.5 border-t border-line/80 pt-4 text-[0.8125rem] text-muted">
                              {isNonEmpty(event.host) ? (
                                <p className="flex items-start gap-2">
                                  <Landmark
                                    size={14}
                                    aria-hidden="true"
                                    className="mt-1 shrink-0 text-gold-600"
                                  />
                                  <span>{event.host}</span>
                                </p>
                              ) : null}
                              {isNonEmpty(event.location) ? (
                                <p className="flex items-start gap-2">
                                  <MapPin
                                    size={14}
                                    aria-hidden="true"
                                    className="mt-1 shrink-0 text-gold-600"
                                  />
                                  <span>{event.location}</span>
                                </p>
                              ) : null}
                            </div>
                          )}
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-line bg-white/70 p-6 text-sm text-muted">
                Conference presentations, workshops, and guest lectures will be
                listed here.
              </p>
            )}
          </div>

          {/* Memberships */}
          <Reveal delay={120} className="lg:col-span-4">
            <div className="section-dark relative flex h-full flex-col overflow-hidden rounded-2xl bg-navy-800 p-6 text-white shadow-card sm:p-7 lg:sticky lg:top-28">
              <div
                aria-hidden="true"
                className="bg-blueprint absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom_left,black,transparent_75%)]"
              />
              <div
                aria-hidden="true"
                className="absolute -right-14 -top-16 h-48 w-48 rounded-full border border-gold-400/20"
              />

              <div className="relative flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold-400/30 bg-gold-400/10 text-gold-300">
                  <Users size={19} aria-hidden="true" />
                </span>
                <h3 className="font-display text-[1.4rem] font-semibold leading-tight text-white">
                  Professional Memberships
                </h3>
              </div>

              <p className="relative mt-4 text-sm leading-relaxed text-royal-100/75">
                Memberships and roles in scholarly associations, research
                networks, and academic committees.
              </p>

              {memberships.length > 0 ? (
                <ul className="relative mt-6 flex-1 divide-y divide-white/10">
                  {memberships.map((membership, index) => (
                    <li
                      key={`${membership.organization}-${index}`}
                      className={index === 0 ? 'pb-4' : 'py-4 last:pb-0'}
                    >
                      <p className="font-display text-[1.075rem] font-semibold leading-snug text-white">
                        {membership.organization}
                      </p>
                      {isNonEmpty(membership.role) ? (
                        <p className="mt-1.5 text-sm font-medium text-gold-300">
                          {membership.role}
                        </p>
                      ) : null}
                      {isNonEmpty(membership.period) ? (
                        <p className="mt-1 text-xs tracking-wide text-royal-100/65">
                          {membership.period}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="relative mt-5 flex-1 text-sm text-royal-100/70">
                  Professional memberships will be listed here.
                </p>
              )}

              <div className="relative mt-8 border-t border-white/10 pt-5">
                <a
                  href="#contact"
                  className="group inline-flex items-center gap-2 text-sm font-semibold text-gold-300 transition-colors hover:text-gold-200"
                >
                  Speaking and event enquiries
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
    </section>
  );
}
