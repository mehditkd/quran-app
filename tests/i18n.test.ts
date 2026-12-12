import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOCALE,
  LOCALES,
  directionOf,
  interpolate,
  isLocale,
  placeholdersOf,
  pluralCategory,
  translate,
  type Locale,
  type Message,
} from '../src/core/i18n';
import ar from '../src/i18n/locales/ar';
import en from '../src/i18n/locales/en';
import fr from '../src/i18n/locales/fr';

const catalogs: Record<Locale, Record<string, Message>> = { fr, ar, en };

describe('i18n engine', () => {
  it('defaults to French', () => {
    expect(DEFAULT_LOCALE).toBe('fr');
    expect(isLocale('ar')).toBe(true);
    expect(isLocale('de')).toBe(false);
    expect(directionOf('ar')).toBe('rtl');
    expect(directionOf('fr')).toBe('ltr');
  });

  it('interpolates placeholders and keeps unknown ones', () => {
    expect(interpolate('{a} et {b}', { a: 1, b: 'x' })).toBe('1 et x');
    expect(interpolate('{a} {missing}', { a: 1 })).toBe('1 {missing}');
  });

  it('applies plural rules', () => {
    expect(pluralCategory('fr', 0)).toBe('one');
    expect(pluralCategory('fr', 1)).toBe('one');
    expect(pluralCategory('fr', 2)).toBe('other');
    expect(pluralCategory('en', 0)).toBe('other');
    expect(pluralCategory('en', 1)).toBe('one');
    expect(['zero', 'one', 'two', 'few', 'few', 'many', 'many', 'other', 'few'].map((_, i) =>
      pluralCategory('ar', [0, 1, 2, 3, 10, 11, 99, 100, 103][i]),
    )).toEqual(['zero', 'one', 'two', 'few', 'few', 'many', 'many', 'other', 'few']);
  });

  it('translates with plural forms and falls back to French then to the key', () => {
    expect(translate('fr', fr, 'surahList.meta', { count: 1, page: 1 })).toBe('1 verset · page 1');
    expect(translate('fr', fr, 'surahList.meta', { count: 7, page: 1 })).toBe('7 versets · page 1');
    expect(translate('en', en, 'surahList.meta', { count: 7, page: 1 })).toBe('7 verses · page 1');
    const partial: Partial<Record<string, Message>> = {};
    expect(translate('en', partial, 'app.title', undefined, fr)).toBe('Le Coran');
    expect(translate('en', partial, 'nope')).toBe('nope');
  });
});

describe('UI catalogs', () => {
  const frKeys = Object.keys(fr).sort();

  for (const locale of LOCALES) {
    it(`${locale}: same keys as French, non-empty, same placeholders`, () => {
      const cat = catalogs[locale];
      expect(Object.keys(cat).sort()).toEqual(frKeys);
      for (const key of frKeys) {
        const msg = cat[key];
        const texts = typeof msg === 'string' ? [msg] : Object.values(msg);
        for (const t of texts) expect(t?.trim().length, `${locale} ${key}`).toBeGreaterThan(0);
        expect(placeholdersOf(msg), `${locale} ${key}`).toEqual(placeholdersOf(fr[key as keyof typeof fr]));
      }
    });
  }
});

// Guard: no UI text hardcoded in screens/components (it must go through the catalogs).
function sourceFiles(dir: string): string[] {
  let out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out = out.concat(sourceFiles(p));
    else if (/\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

describe('no hardcoded UI text', () => {
  const dirs = ['src/app', 'src/components'].filter((d) => {
    try {
      return statSync(d).isDirectory();
    } catch {
      return false;
    }
  });
  const files = dirs.flatMap(sourceFiles);

  it('finds the screens', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  for (const file of files) {
    it(file, () => {
      const src = readFileSync(file, 'utf8');
      // Letters directly between JSX tags, e.g. <Text>Bonjour</Text> or "> 12 versets".
      const jsxText = [...src.matchAll(/>([^<>{}]*\p{L}[^<>{}]*)</gu)]
        .map((m) => m[1].trim())
        .filter((t) => t && !/^[\w.]+$/.test(t) && !t.includes('=>') && !t.includes('('));
      expect(jsxText, 'JSX text').toEqual([]);
      // Words between two JSX expressions, e.g. "{n} versets · page {p}".
      const between = [...src.matchAll(/\}([^{}<>\n'"`=();]*\p{L}[^{}<>\n'"`=();]*)[{<]/gu)]
        .map((m) => m[1].trim())
        .filter((t) => !/^(else|catch|finally|while|as|extends|keyof|typeof)$/.test(t));
      expect(between, 'text between JSX expressions').toEqual([]);
      // Literal strings in user-visible props.
      const props = [
        ...src.matchAll(/\b(title|placeholder|accessibilityLabel|accessibilityHint|label)\s*[:=]\s*\{?\s*(['"`])([^'"`]*\p{L}[^'"`]*)\2/gu),
      ].map((m) => m[0]);
      expect(props, 'literal props').toEqual([]);
    });
  }
});
