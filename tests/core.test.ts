import { describe, expect, it } from 'vitest';
import { newCard, review, dueCards } from '../src/core/srs';
import { todayTarget, currentStreak, type Khatma } from '../src/core/khatma';
import { buildQueue, RECITERS, verseAudioUrl } from '../src/core/playlist';
import { getVerse, versesBetween } from '../src/core/quran';

const DAY = 86_400_000;

describe('srs', () => {
  it('grows the interval on success and resets on failure', () => {
    let c = newCard('p1', 1, 7, 0);
    c = review(c, 2, 0);
    expect(c.intervalDays).toBe(1);
    c = review(c, 2, c.dueAt);
    expect(c.intervalDays).toBe(6);
    c = review(c, 2, c.dueAt);
    expect(c.intervalDays).toBeGreaterThan(6);
    const failed = review(c, 0, c.dueAt);
    expect(failed.intervalDays).toBe(1);
    expect(failed.lapses).toBe(1);
  });

  it('lists weakest due cards first', () => {
    const a = { ...newCard('a', 1, 7, 0), lapses: 0 };
    const b = { ...newCard('b', 8, 20, 0), lapses: 3 };
    const later = { ...newCard('c', 21, 30, 0), dueAt: 10 * DAY };
    expect(dueCards([a, b, later], DAY).map((c) => c.id)).toEqual(['b', 'a']);
  });
});

describe('khatma', () => {
  it('re-adjusts the daily target', () => {
    const k: Khatma = { startDate: '2026-01-01', endDate: '2026-01-30', pagesRead: [] };
    expect(todayTarget(k, '2026-01-01')).toBe(21); // 604 / 30
    const ahead = { ...k, pagesRead: Array.from({ length: 100 }, (_, i) => i + 1) };
    expect(todayTarget(ahead, '2026-01-02')).toBe(18); // 504 / 29
  });

  it('pauses do not break streaks', () => {
    const active = new Set(['2026-01-01', '2026-01-02', '2026-01-04']);
    const paused = new Set(['2026-01-03']);
    expect(currentStreak(active, paused, '2026-01-04')).toBe(3);
    expect(currentStreak(active, new Set(), '2026-01-04')).toBe(1);
  });
});

describe('playlist', () => {
  it('builds loops over any range', () => {
    const range = versesBetween(getVerse(2, 255), getVerse(2, 257));
    const q = buildQueue(range, RECITERS[0], { verseRepeat: 2, rangeRepeat: 3 });
    expect(q.length).toBe(3 * 3 * 2);
    expect(verseAudioUrl(RECITERS[0], { surah: 2, ayah: 255 })).toBe(
      'https://everyayah.com/data/Husary_128kbps/002255.mp3',
    );
  });
});
