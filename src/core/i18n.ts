// Pure i18n engine: message lookup, {placeholder} interpolation and plural forms.
// No React Native import here, so it can be unit-tested with vitest.

export const LOCALES = ['fr', 'ar', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'fr';

export type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';
/** Plural message: `other` is required, other categories fall back to it. */
export type PluralMessage = Partial<Record<PluralCategory, string>> & { other: string };
export type Message = string | PluralMessage;
export type Params = Record<string, string | number>;

export function isLocale(x: unknown): x is Locale {
  return typeof x === 'string' && (LOCALES as readonly string[]).includes(x);
}

/** Text direction of the UI for a locale. */
export function directionOf(locale: Locale): 'rtl' | 'ltr' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

/** CLDR cardinal plural rules (integers) for the supported locales. */
export function pluralCategory(locale: Locale, n: number): PluralCategory {
  const i = Math.floor(Math.abs(n));
  switch (locale) {
    case 'fr':
      return i === 0 || i === 1 ? 'one' : 'other';
    case 'en':
      return n === 1 ? 'one' : 'other';
    case 'ar': {
      if (i === 0) return 'zero';
      if (i === 1) return 'one';
      if (i === 2) return 'two';
      const m = i % 100;
      if (m >= 3 && m <= 10) return 'few';
      if (m >= 11 && m <= 99) return 'many';
      return 'other';
    }
  }
}

export function interpolate(template: string, params: Params = {}): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  );
}

/**
 * Resolve a message. Plural messages use `params.count`.
 * Missing keys fall back to `fallback` (the French catalog), then to the key itself.
 */
export function translate<K extends string>(
  locale: Locale,
  catalog: Partial<Record<K, Message>>,
  key: K,
  params?: Params,
  fallback?: Partial<Record<K, Message>>,
): string {
  const msg = catalog[key] ?? fallback?.[key];
  if (msg === undefined) return key;
  if (typeof msg === 'string') return interpolate(msg, params);
  const count = Number(params?.count ?? 0);
  const form = msg[pluralCategory(locale, count)] ?? msg.other;
  return interpolate(form, params);
}

/** Placeholder names used by a message (all plural forms merged), for consistency checks. */
export function placeholdersOf(msg: Message): string[] {
  const texts = typeof msg === 'string' ? [msg] : Object.values(msg);
  const names = new Set<string>();
  for (const t of texts) for (const m of (t ?? '').matchAll(/\{(\w+)\}/g)) names.add(m[1]);
  return [...names].sort();
}
