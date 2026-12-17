import {
  Award,
  BadgeCheck,
  BookMarked,
  BookOpen,
  Briefcase,
  CalendarDays,
  ChartColumn,
  ClipboardCheck,
  Database,
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
  HandCoins,
  Landmark,
  Lightbulb,
  Medal,
  Mic,
  Microscope,
  Network,
  PenLine,
  Presentation,
  Scale,
  ScrollText,
  Star,
  Trophy,
  Users,
} from 'lucide-react';

/**
 * Maps icon keys used in the content JSON files to Lucide icon components.
 * Keep this list in sync with the icon options in public/admin/config.yml.
 * Add new keys here to make them available in the content manager.
 */
export const iconMap = {
  award: Award,
  'badge-check': BadgeCheck,
  'book-marked': BookMarked,
  'book-open': BookOpen,
  briefcase: Briefcase,
  'calendar-days': CalendarDays,
  'chart-column': ChartColumn,
  'clipboard-check': ClipboardCheck,
  database: Database,
  'file-text': FileText,
  'flask-conical': FlaskConical,
  globe: Globe,
  'graduation-cap': GraduationCap,
  'hand-coins': HandCoins,
  landmark: Landmark,
  lightbulb: Lightbulb,
  medal: Medal,
  mic: Mic,
  microscope: Microscope,
  network: Network,
  'pen-line': PenLine,
  presentation: Presentation,
  scale: Scale,
  'scroll-text': ScrollText,
  star: Star,
  trophy: Trophy,
  users: Users,
};

export function getIcon(name, fallback = BookOpen) {
  return iconMap[name] || fallback;
}
