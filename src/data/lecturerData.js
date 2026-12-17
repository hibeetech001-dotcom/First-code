/**
 * ---------------------------------------------------------------------------
 * SITE DATA
 * ---------------------------------------------------------------------------
 * Content lives in `src/content/` as JSON and is edited through the content
 * manager at `/admin` (Sveltia CMS). This file only assembles that content into
 * the shape the React components expect, so components never need changing.
 *
 * Editing without the CMS is still possible: edit the JSON files directly.
 *
 * Conventions
 *  - Text written in CAPITALS (e.g. FULL_NAME, ACADEMIC_TITLE) is a placeholder.
 *  - Replace placeholders with verified information before publishing.
 *  - Links that are empty ("") are hidden automatically, so nothing is broken.
 *  - Publications and other template entries marked `isSample: true` are
 *    clearly labelled samples. Replace or remove them.
 *  - Icons use names from src/utils/iconMap.js.
 * ---------------------------------------------------------------------------
 */

import profile from '../content/profile.json';
import intros from '../content/intros.json';
import teachingContent from '../content/teaching.json';
import researchContent from '../content/research.json';
import experienceContent from '../content/experience.json';
import qualificationsContent from '../content/qualifications.json';
import achievementsContent from '../content/achievements.json';
import conferencesContent from '../content/conferences.json';
import profilesContent from '../content/profiles.json';

/*
 * One JSON file per publication. The filename becomes the stable React key
 * (e.g. sample-journal-1.json -> "sample-journal-1"), so renaming a file is
 * safe but changes that key.
 */
const publicationModules = import.meta.glob('../content/publications/*.json', {
  eager: true,
});

const publicationItems = Object.entries(publicationModules)
  .map(([filePath, module]) => {
    const id = filePath.split('/').pop().replace(/\.json$/i, '');
    return { id, ...(module.default ?? module) };
  })
  .sort(
    (a, b) =>
      (Number(b.year) || 0) - (Number(a.year) || 0) ||
      String(a.title).localeCompare(String(b.title)),
  );

export const lecturerData = {
  personal: profile.personal,
  hero: profile.hero,
  about: profile.about,

  teaching: {
    intro: intros.teaching,
    ...teachingContent,
  },

  research: {
    intro: intros.research,
    ...researchContent,
  },

  /*
   * Categories are defined in code so the labels, filters, and icons stay in
   * sync. Publications reference these IDs in the CMS.
   */
  publicationCategories: [
    { id: 'journal', label: 'Journal Articles', singular: 'Journal Article' },
    { id: 'conference', label: 'Conference Papers', singular: 'Conference Paper' },
    { id: 'book', label: 'Books & Book Chapters', singular: 'Book / Chapter' },
    { id: 'report', label: 'Research Reports', singular: 'Research Report' },
  ],

  publications: {
    intro: intros.publications,
    items: publicationItems,
  },

  experience: {
    intro: intros.experience,
    ...experienceContent,
  },

  qualifications: {
    intro: intros.qualifications,
    ...qualificationsContent,
  },

  achievements: {
    intro: intros.achievements,
    ...achievementsContent,
  },

  conferences: {
    intro: intros.conferences,
    ...conferencesContent,
  },

  profiles: {
    intro: intros.profiles,
    ...profilesContent,
  },

  contact: {
    intro: intros.contact,
  },
};
