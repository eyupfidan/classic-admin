export const cx = (...parts) => parts.flat().filter(Boolean).join(' ');

export const uniq = (list) => [...new Set(list.filter(Boolean))];

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/** URL-safe slug. Handles the Turkish dotless ı, which NFD cannot decompose. */
export const slugify = (text, locale = 'en') =>
  String(text)
    .toLocaleLowerCase(locale)
    .replaceAll('ı', 'i')
    .replaceAll('ß', 'ss')
    .replace(/['’`]/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Accent- and case-insensitive form used by every search box in the library. */
export const fold = (text, locale) => slugify(text, locale).replaceAll('-', ' ');

export const initials = (name = '', locale) =>
  name
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toLocaleUpperCase(locale);

export const formatDate = (date, locale, options = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(date).toLocaleDateString(locale, options);

/** Local calendar date as YYYY-MM-DD (toISOString would shift the day). */
export const toISODate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const fromISODate = (value) => {
  const [y, m, d] = String(value || '').slice(0, 10).split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};

export const formatBytes = (bytes) => {
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  while (bytes >= 1000 && i < units.length - 1) {
    bytes /= 1000;
    i += 1;
  }
  return `${Math.round(bytes * 10) / 10} ${units[i]}`;
};

export const countWords = (html) => {
  const template = document.createElement('template');
  template.innerHTML = html.replace(/<\/(p|h[1-6]|li|div|blockquote|td|th)>|<br\s*\/?>/gi, ' ');
  return (template.content.textContent.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) || []).length;
};
