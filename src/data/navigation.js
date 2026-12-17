/**
 * Primary navigation links. Each `id` matches a section id on the home page.
 * Used by both the Navbar and the Footer so the two stay in sync.
 */
export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'teaching', label: 'Teaching' },
  { id: 'research', label: 'Research' },
  { id: 'publications', label: 'Publications' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

export const navSectionIds = navItems.map((item) => item.id);
