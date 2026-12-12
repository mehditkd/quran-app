import { describe, expect, it } from 'vitest';
import divisions from '../assets/quran/divisions.json';
import {
  QUARTER_STARTS,
  SAJDA_VERSE_IDS,
  TOTAL_HIZBS,
  TOTAL_QUARTERS,
  hasSajda,
  hizbPosition,
  hizbStart,
  quarterStart,
  sajdaVerses,
  startsQuarter,
} from '../src/core/divisions';
import { TOTAL_VERSES, getVerse, verses } from '../src/core/quran';

const RUB = '۞';
const SAJDA = '۩';
const ref = (v: { surah: number; ayah: number }) => `${v.surah}:${v.ayah}`;

describe('hizb quarters', () => {
  it('has 60 hizbs and 240 strictly ascending quarters starting at 1:1', () => {
    expect(TOTAL_HIZBS).toBe(60);
    expect(QUARTER_STARTS).toHaveLength(TOTAL_QUARTERS);
    expect(TOTAL_QUARTERS).toBe(240);
    expect(QUARTER_STARTS[0]).toBe(1);
    for (let i = 1; i < QUARTER_STARTS.length; i++) expect(QUARTER_STARTS[i]).toBeGreaterThan(QUARTER_STARTS[i - 1]);
    expect(QUARTER_STARTS[QUARTER_STARTS.length - 1]).toBeLessThanOrEqual(TOTAL_VERSES);
  });

  it('matches every rub el hizb mark printed in the official text, and only those (plus surah starts)', () => {
    const marked = verses.filter((v) => v.text.includes(RUB)).map((v) => v.id);
    const starts = new Set(QUARTER_STARTS);
    for (const id of marked) expect(starts.has(id)).toBe(true);
    for (const id of QUARTER_STARTS) {
      const v = verses[id - 1];
      expect(v.text.includes(RUB) || v.ayah === 1, ref(v)).toBe(true);
    }
  });

  it('starts each juz every 8 quarters (within one verse of the official juz field)', () => {
    for (let juz = 1; juz <= 30; juz++) {
      const first = verses.find((v) => v.juz === juz)!;
      expect(Math.abs(QUARTER_STARTS[(juz - 1) * 8] - first.id), `juz ${juz}`).toBeLessThanOrEqual(1);
    }
    expect(divisions.juzFieldDifferences.map((d) => d.juz)).toEqual([4, 11]);
  });

  it('locates verses', () => {
    expect(hizbPosition(getVerse(1, 1))).toEqual({ quarterIndex: 1, hizb: 1, quarter: 1 });
    expect(hizbPosition(getVerse(2, 25))).toEqual({ quarterIndex: 1, hizb: 1, quarter: 1 });
    expect(hizbPosition(getVerse(2, 26))).toEqual({ quarterIndex: 2, hizb: 1, quarter: 2 });
    expect(hizbPosition(getVerse(2, 142))).toEqual({ quarterIndex: 9, hizb: 3, quarter: 1 });
    expect(hizbPosition(getVerse(114, 6))).toEqual({ quarterIndex: 240, hizb: 60, quarter: 4 });
    expect(ref(hizbStart(3))).toBe('2:142');
    expect(ref(hizbStart(60))).toBe(ref(quarterStart(237)));
    expect(startsQuarter(getVerse(2, 26))).toBe(true);
    expect(startsQuarter(getVerse(2, 27))).toBe(false);
    expect(() => hizbStart(61)).toThrow(RangeError);
    expect(() => quarterStart(0)).toThrow(RangeError);
  });

  it('covers every verse exactly once, in order', () => {
    let last = 0;
    for (const v of verses) {
      const p = hizbPosition(v);
      expect(p.quarterIndex === last || p.quarterIndex === last + 1).toBe(true);
      last = p.quarterIndex;
    }
    expect(last).toBe(240);
  });
});

describe('sajdas', () => {
  it('has the 15 sajda verses marked in the official text', () => {
    expect(SAJDA_VERSE_IDS).toHaveLength(15);
    const marked = verses.filter((v) => v.text.includes(SAJDA)).map((v) => v.id);
    expect([...SAJDA_VERSE_IDS]).toEqual(marked);
    expect(sajdaVerses().map(ref)).toEqual([
      '7:206', '13:15', '16:50', '17:109', '19:58', '22:18', '22:77', '25:60',
      '27:26', '32:15', '38:24', '41:38', '53:62', '84:21', '96:19',
    ]);
    expect(hasSajda(getVerse(96, 19))).toBe(true);
    expect(hasSajda(getVerse(96, 18))).toBe(false);
  });
});
