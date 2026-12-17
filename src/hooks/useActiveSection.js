import { useEffect, useState } from 'react';

/**
 * Tracks which top-level section is currently in view.
 * Uses scroll position rather than IntersectionObserver so that sections
 * without a nav entry (Experience, Qualifications, etc.) keep the previous
 * nav item highlighted until the next tracked section arrives.
 */
export function useActiveSection(sectionIds, headerOffset = 150) {
  const [activeSection, setActiveSection] = useState(sectionIds[0] ?? '');

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;

      const scrollPosition = window.scrollY + headerOffset;
      const doc = document.documentElement;
      const atBottom =
        window.innerHeight + window.scrollY >= doc.scrollHeight - 4;

      if (atBottom) {
        setActiveSection(sectionIds[sectionIds.length - 1]);
        return;
      }

      let current = sectionIds[0];

      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (!element) continue;
        const top = element.getBoundingClientRect().top + window.scrollY;
        if (top <= scrollPosition) current = id;
      }

      setActiveSection(current);
    };

    const onScrollOrResize = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [sectionIds, headerOffset]);

  return activeSection;
}
