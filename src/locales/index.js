import { en } from './en.js';
import { tr } from './tr.js';

export const locales = { en, tr };

const merge = (base, extra = {}) => {
  const out = { ...base };
  for (const [key, value] of Object.entries(extra)) {
    if (value === undefined) continue;
    const nested = value && typeof value === 'object' && !Array.isArray(value);
    out[key] = nested ? merge(base[key] || {}, value) : value;
  }
  return out;
};

/** Builds a complete locale from a partial one; missing keys stay English. */
export const defineLocale = (partial) => merge(en, partial);

/** Resolves a code ('tr', 'tr-TR') or a locale object, then applies overrides. */
export function resolveLocale(locale = 'en', overrides) {
  const pack =
    typeof locale === 'string' ? locales[locale] || locales[locale.split('-')[0]] || en : locale;
  return merge(defineLocale(pack), overrides);
}
