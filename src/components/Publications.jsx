import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BookMarked,
  BookOpen,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Info,
  Presentation,
  RotateCcw,
  ScrollText,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import { lecturerData } from '../data/lecturerData';
import {
  isExternalUrl,
  isNonEmpty,
  isUsableAssetUrl,
  isValidHttpUrl,
  toDoiUrl,
} from '../utils/helpers';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

const categoryIcons = {
  journal: FileText,
  conference: Presentation,
  book: BookMarked,
  report: ScrollText,
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title', label: 'Title A–Z' },
];

function PublicationCard({ item, category }) {
  const CategoryIcon = categoryIcons[item.category] || FileText;
  const doiUrl = toDoiUrl(item.doi);
  const externalUrl = isValidHttpUrl(item.url) ? item.url.trim() : '';
  const pdfUrl = isUsableAssetUrl(item.pdf) ? item.pdf.trim() : '';
  const pdfIsExternal = isExternalUrl(pdfUrl);

  const authors = (Array.isArray(item.authors) ? item.authors : [item.authors])
    .filter(isNonEmpty)
    .join(', ');
  const keywords = (Array.isArray(item.keywords) ? item.keywords : []).filter(
    isNonEmpty,
  );
  const hasActions = Boolean(doiUrl || externalUrl || pdfUrl);

  return (
    <article className="card-enter group relative overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-soft transition-all duration-300 hover:border-royal-200 hover:shadow-card sm:p-7">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[3px] bg-gold-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-royal-50 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-royal-700">
          <CategoryIcon size={13} aria-hidden="true" />
          {category?.singular || 'Publication'}
        </span>

        {item.isSample ? (
          <span className="inline-flex items-center rounded-full border border-gold-200 bg-gold-50 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-gold-700">
            Sample placeholder
          </span>
        ) : null}

        <span className="ml-auto inline-flex items-baseline font-display text-[1.65rem] font-semibold leading-none text-navy-800">
          <span className="sr-only">Year: </span>
          {item.year}
        </span>
      </div>

      {/* Title, authors, venue */}
      <h3 className="mt-4 max-w-4xl font-display text-[1.35rem] font-semibold leading-snug text-navy-800 sm:text-[1.5rem]">
        {item.title}
      </h3>

      {authors ? (
        <p className="mt-2.5 text-sm font-medium leading-relaxed text-ink">
          {authors}
        </p>
      ) : null}

      {isNonEmpty(item.venue) ? (
        <p className="mt-1.5 flex items-start gap-2 text-sm italic leading-relaxed text-muted">
          <BookOpen
            size={15}
            aria-hidden="true"
            className="mt-1 shrink-0 text-gold-600"
          />
          <span>{item.venue}</span>
        </p>
      ) : null}

      {isNonEmpty(item.abstract) ? (
        <p className="mt-4 max-w-5xl text-[0.9375rem] leading-relaxed text-muted">
          {item.abstract}
        </p>
      ) : null}

      {/* Keywords + actions */}
      {keywords.length > 0 || hasActions ? (
        <div className="mt-6 flex flex-col gap-4 border-t border-line pt-5 lg:flex-row lg:items-center lg:justify-between">
          {keywords.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5" aria-label="Keywords">
              {keywords.map((keyword) => (
                <li
                  key={keyword}
                  className="rounded-md bg-mist px-2.5 py-1 text-[0.6875rem] font-medium tracking-wide text-muted"
                >
                  {keyword}
                </li>
              ))}
            </ul>
          ) : (
            <span aria-hidden="true" />
          )}

          {hasActions ? (
            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
              {externalUrl ? (
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-[0.8125rem] font-semibold text-navy-800 transition-colors hover:border-royal-600 hover:text-royal-700 sm:h-10"
                >
                  View publication
                  <ExternalLink size={14} aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : null}

              {doiUrl ? (
                <a
                  href={doiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-[0.8125rem] font-semibold text-navy-800 transition-colors hover:border-royal-600 hover:text-royal-700 sm:h-10"
                >
                  DOI
                  <ExternalLink size={14} aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : null}

              {pdfUrl ? (
                <a
                  href={pdfUrl}
                  {...(pdfIsExternal
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : { download: '' })}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-navy-800 px-4 text-[0.8125rem] font-semibold text-white transition-colors hover:bg-navy-700 sm:h-10"
                >
                  <Download size={15} aria-hidden="true" />
                  Download PDF
                  {pdfIsExternal ? (
                    <span className="sr-only">(opens in a new tab)</span>
                  ) : null}
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

export default function Publications() {
  const { publications, publicationCategories } = lecturerData;
  const items = publications.items;
  const categories = publicationCategories;

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const categoryLookup = useMemo(
    () => Object.fromEntries(categories.map((entry) => [entry.id, entry])),
    [categories],
  );

  const counts = useMemo(() => {
    const base = { all: items.length };
    for (const entry of categories) {
      base[entry.id] = items.filter((item) => item.category === entry.id).length;
    }
    return base;
  }, [items, categories]);

  const filteredItems = useMemo(() => {
    const terms = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const result = items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (terms.length === 0) return true;

      const haystack = [
        item.title,
        ...(Array.isArray(item.authors) ? item.authors : [item.authors]),
        item.year,
        item.venue,
        item.abstract,
        ...(Array.isArray(item.keywords) ? item.keywords : []),
        categoryLookup[item.category]?.label,
        categoryLookup[item.category]?.singular,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return terms.every((term) => haystack.includes(term));
    });

    return [...result].sort((a, b) => {
      if (sortBy === 'title') return String(a.title).localeCompare(String(b.title));
      const yearA = Number(a.year) || 0;
      const yearB = Number(b.year) || 0;
      if (yearA !== yearB) {
        return sortBy === 'oldest' ? yearA - yearB : yearB - yearA;
      }
      return String(a.title).localeCompare(String(b.title));
    });
  }, [items, query, category, sortBy, categoryLookup]);

  const activeCategory = categoryLookup[category];
  const trimmedQuery = query.trim();
  const hasActiveFilters =
    trimmedQuery !== '' || category !== 'all' || sortBy !== 'newest';
  const hasSampleRecords = items.some((item) => item.isSample);

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setSortBy('newest');
  };

  let emptyDescription =
    'Try a different keyword or reset the filters.';
  if (trimmedQuery && category !== 'all' && activeCategory) {
    emptyDescription = `No records match “${trimmedQuery}” in ${activeCategory.label}. Try a different keyword or clear the filters.`;
  } else if (trimmedQuery) {
    emptyDescription = `No records match “${trimmedQuery}”. Try a different keyword or check your spelling.`;
  } else if (category !== 'all' && activeCategory) {
    emptyDescription = `There are no publications in ${activeCategory.label} yet. Try another category or view all publications.`;
  }

  return (
    <section
      id="publications"
      aria-labelledby="publications-title"
      className="relative border-y border-line/70 bg-mist py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <Reveal>
          <SectionHeader
            id="publications-title"
            index="04"
            eyebrow="Publications"
            title="Selected publications and scholarly work"
            description={publications.intro}
          />
        </Reveal>

        {hasSampleRecords ? (
          <Reveal delay={50}>
            <div className="mt-8 flex items-start gap-3 rounded-xl border border-gold-200/80 bg-gold-50/80 px-4 py-3.5 text-sm leading-relaxed text-gold-700 sm:px-5">
              <Info size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
              <p>
                <span className="font-semibold">Sample content:</span> records
                marked “Sample placeholder” demonstrate the layout and are not
                real publications. Replace them with verified citations in the
                content manager before publishing.
              </p>
            </div>
          </Reveal>
        ) : null}

        {/* Search, sort, filter toolbar */}
        {items.length > 0 ? (
          <Reveal delay={90}>
            <div className="mt-8 rounded-2xl border border-line bg-white p-4 shadow-soft sm:p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative flex-1">
                  <label htmlFor="publication-search" className="sr-only">
                    Search publications
                  </label>
                  <Search
                    size={18}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted/70"
                  />
                  <input
                    id="publication-search"
                    type="text"
                    inputMode="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    spellCheck="false"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by title, author, venue, or keyword"
                    className="h-12 w-full rounded-xl border border-line bg-mist/60 pl-11 pr-11 text-sm text-ink placeholder:text-muted transition focus:border-royal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-royal-600/25"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-line/70 hover:text-navy-800"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                <div className="relative lg:w-60">
                  <label htmlFor="publication-sort" className="sr-only">
                    Sort publications
                  </label>
                  <ArrowUpDown
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted/70"
                  />
                  <select
                    id="publication-sort"
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-line bg-white pl-11 pr-10 text-sm font-medium text-navy-800 transition focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-600/25"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted/70"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-4 border-t border-line/80 pt-4 xl:flex-row xl:items-center xl:justify-between">
                <div
                  role="group"
                  aria-label="Filter by publication category"
                  className="flex flex-wrap gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setCategory('all')}
                    aria-pressed={category === 'all'}
                    className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[0.8125rem] font-semibold transition-colors ${
                      category === 'all'
                        ? 'border-navy-800 bg-navy-800 text-white'
                        : 'border-line bg-white text-ink/75 hover:border-navy-800/25 hover:text-navy-800'
                    }`}
                  >
                    All Publications
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[0.65rem] font-semibold tabular-nums ${
                        category === 'all'
                          ? 'bg-white/15 text-white'
                          : 'bg-mist text-muted'
                      }`}
                    >
                      {counts.all}
                    </span>
                  </button>

                  {categories.map((entry) => {
                    const isActive = category === entry.id;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setCategory(entry.id)}
                        aria-pressed={isActive}
                        className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[0.8125rem] font-semibold transition-colors ${
                          isActive
                            ? 'border-navy-800 bg-navy-800 text-white'
                            : 'border-line bg-white text-ink/75 hover:border-navy-800/25 hover:text-navy-800'
                        }`}
                      >
                        {entry.label}
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[0.65rem] font-semibold tabular-nums ${
                            isActive
                              ? 'bg-white/15 text-white'
                              : 'bg-mist text-muted'
                          }`}
                        >
                          {counts[entry.id] ?? 0}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs font-medium text-muted xl:shrink-0"
                >
                  Showing{' '}
                  <span className="font-semibold text-navy-800">
                    {filteredItems.length}
                  </span>{' '}
                  of {items.length}{' '}
                  {items.length === 1 ? 'publication' : 'publications'}
                </p>
              </div>
            </div>
          </Reveal>
        ) : null}

        {/* Publication list / empty states */}
        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mist text-muted">
              <FileText size={24} aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold text-navy-800">
              Publications will appear here
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              No publication records have been added yet. Add verified entries in
              the content manager.
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center"
          >
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mist text-muted">
              <SearchX size={24} aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold text-navy-800">
              No publications found
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              {emptyDescription}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-navy-800 px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
            >
              <RotateCcw size={15} aria-hidden="true" />
              Clear search and filters
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {filteredItems.map((item) => (
              <PublicationCard
                key={item.id}
                item={item}
                category={categoryLookup[item.category]}
              />
            ))}
            {hasActiveFilters ? (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="group inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-muted transition-colors hover:text-royal-700"
                >
                  <RotateCcw
                    size={15}
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:-rotate-45"
                  />
                  Reset search, filters, and sorting
                </button>
              </div>
            ) : null}
          </div>
        )}

      </div>
    </section>
  );
}
