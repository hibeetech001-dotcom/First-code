/**
 * Small, dependency-free helpers shared across components.
 */

export function isNonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidEmail(value) {
  if (!isNonEmpty(value)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function isValidHttpUrl(value) {
  if (!isNonEmpty(value)) return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Accepts a local public path ("/documents/file.pdf") or a full http(s) URL.
 */
export function isUsableAssetUrl(value) {
  if (!isNonEmpty(value)) return false;
  const trimmed = value.trim();
  return trimmed.startsWith('/') || isValidHttpUrl(trimmed);
}

export function isExternalUrl(value) {
  return isValidHttpUrl(value);
}

/**
 * Converts a DOI (raw "10.xxxx/..." or a full URL) into a resolvable https link.
 * Returns an empty string for empty or malformed values so no broken links render.
 */
export function toDoiUrl(value) {
  if (!isNonEmpty(value)) return '';
  const trimmed = value.trim();
  if (isValidHttpUrl(trimmed)) return trimmed;
  const cleaned = trimmed.replace(/^doi:\s*/i, '');
  return /^10\.\d{4,9}\/\S+$/.test(cleaned)
    ? `https://doi.org/${cleaned}`
    : '';
}

export function isValidPhone(value) {
  if (!isNonEmpty(value)) return false;
  const digits = value.replace(/\D/g, '');
  const allowed = /^[+\d\s().-]+$/.test(value.trim());
  return allowed && digits.length >= 7 && digits.length <= 15;
}

export function toTelHref(value) {
  return `tel:${value.trim().replace(/[^\d+]/g, '')}`;
}

export function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}
