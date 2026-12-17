/**
 * Consistent section heading: index number, short rule, eyebrow label,
 * serif title and optional introductory paragraph.
 */
export default function SectionHeader({
  id,
  index,
  eyebrow,
  title,
  description,
  align = 'left',
  dark = false,
  className = '',
}) {
  const centered = align === 'center';

  return (
    <div
      className={`${centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`.trim()}
    >
      <div
        className={`flex items-start gap-3 ${centered ? 'justify-center' : ''}`}
      >
        {index ? (
          <span
            className={`shrink-0 whitespace-nowrap text-xs font-semibold leading-5 tabular-nums tracking-[0.18em] ${
              dark ? 'text-white/60' : 'text-muted'
            }`}
          >
            {index}
          </span>
        ) : null}
        <span
          aria-hidden="true"
          className={`mt-2.5 h-px w-7 shrink-0 ${dark ? 'bg-gold-400/70' : 'bg-gold-600'}`}
        />
        <span
          className={`min-w-0 text-xs font-semibold uppercase leading-5 tracking-[0.2em] ${
            dark ? 'text-gold-300' : 'text-gold-700'
          }`}
        >
          {eyebrow}
        </span>
      </div>

      <h2
        id={id}
        className={`mt-4 font-display text-[2rem] leading-[1.16] tracking-[-0.015em] sm:text-[2.35rem] lg:text-[2.75rem] ${
          dark ? 'text-white' : 'text-navy-800'
        }`}
      >
        {title}
      </h2>

      {description ? (
        <p
          className={`mt-5 text-[1.0625rem] leading-relaxed ${
            dark ? 'text-royal-100/80' : 'text-muted'
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
