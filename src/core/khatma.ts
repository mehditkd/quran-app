// Khatma planner: the daily target re-adjusts to what is actually read, so the plan
// still ends on the chosen date. Counted in pages of the Madani mushaf (604).
import { TOTAL_PAGES } from './quran';

export type Khatma = {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD, inclusive
  pagesRead: number[]; // distinct pages read
};

const DAY = 86_400_000;
const toDay = (iso: string) => Math.floor(Date.parse(iso + 'T00:00:00Z') / DAY);

export function daysLeft(k: Khatma, today: string): number {
  return Math.max(1, toDay(k.endDate) - toDay(today) + 1);
}

export function remainingPages(k: Khatma): number {
  return TOTAL_PAGES - new Set(k.pagesRead).size;
}

/** Pages to read today so the khatma ends on time. */
export function todayTarget(k: Khatma, today: string): number {
  return Math.ceil(remainingPages(k) / daysLeft(k, today));
}

export function progress(k: Khatma): number {
  return 1 - remainingPages(k) / TOTAL_PAGES;
}

// Streaks with pauses: a paused day neither breaks nor extends the streak.
export function currentStreak(activeDays: Set<string>, pausedDays: Set<string>, today: string): number {
  let streak = 0;
  let d = toDay(today);
  const iso = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
  // Today not done yet does not break the streak.
  if (!activeDays.has(iso(d)) && !pausedDays.has(iso(d))) d -= 1;
  for (;; d--) {
    const day = iso(d);
    if (activeDays.has(day)) streak++;
    else if (!pausedDays.has(day)) break;
  }
  return streak;
}
