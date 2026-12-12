// Hizb, quarter (rub el hizb) and sajda metadata of the Madani mushaf.
// Data: assets/quran/divisions.json, built by scripts/import-divisions.mjs (see docs/DATA-SOURCES.md).
import divisions from '../../assets/quran/divisions.json';
import { getVerseById, TOTAL_VERSES, type Verse } from './quran';

export const TOTAL_HIZBS = 60;
export const TOTAL_QUARTERS = 240;

/** Verse id where each quarter starts; index 0 = quarter 1. */
export const QUARTER_STARTS: readonly number[] = divisions.hizbQuarters;
/** Verse ids carrying a sajda (prostration) mark. */
export const SAJDA_VERSE_IDS: readonly number[] = divisions.sajdas;

export type HizbPosition = {
  quarterIndex: number; // 1..240 over the whole Quran
  hizb: number; // 1..60
  quarter: number; // 1..4 within the hizb
};

// quarterOfVerse[id] = quarter index (1..240), filled once.
const quarterOfVerse = new Uint8Array(TOTAL_VERSES + 1);
for (let q = 0; q < QUARTER_STARTS.length; q++) {
  const end = q + 1 < QUARTER_STARTS.length ? QUARTER_STARTS[q + 1] : TOTAL_VERSES + 1;
  for (let id = QUARTER_STARTS[q]; id < end; id++) quarterOfVerse[id] = q + 1;
}
const sajdaSet = new Set(SAJDA_VERSE_IDS);

export function hizbPosition(verse: Pick<Verse, 'id'>): HizbPosition {
  const quarterIndex = quarterOfVerse[verse.id];
  if (!quarterIndex) throw new RangeError(`Unknown verse id ${verse.id}`);
  return {
    quarterIndex,
    hizb: Math.ceil(quarterIndex / 4),
    quarter: ((quarterIndex - 1) % 4) + 1,
  };
}

/** First verse of a quarter (1..240). */
export function quarterStart(quarterIndex: number): Verse {
  const id = QUARTER_STARTS[quarterIndex - 1];
  if (id === undefined) throw new RangeError(`Unknown quarter ${quarterIndex}`);
  return getVerseById(id);
}

/** First verse of a hizb (1..60). */
export function hizbStart(hizb: number): Verse {
  if (!Number.isInteger(hizb) || hizb < 1 || hizb > TOTAL_HIZBS) throw new RangeError(`Unknown hizb ${hizb}`);
  return quarterStart((hizb - 1) * 4 + 1);
}

/** True if this verse starts a quarter (where the rub el hizb sign is shown). */
export function startsQuarter(verse: Pick<Verse, 'id'>): boolean {
  const q = quarterOfVerse[verse.id];
  return q > 0 && QUARTER_STARTS[q - 1] === verse.id;
}

export function hasSajda(verse: Pick<Verse, 'id'>): boolean {
  return sajdaSet.has(verse.id);
}

export function sajdaVerses(): Verse[] {
  return SAJDA_VERSE_IDS.map(getVerseById);
}
