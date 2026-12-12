// Spaced repetition for hifz revision (muraja'ah), simplified SM-2.
// A "card" is a memorized passage (a page or a verse range). Pure functions, no I/O.

export type Grade = 0 | 1 | 2 | 3; // 0 = forgot, 1 = hard, 2 = good, 3 = easy

export type Card = {
  id: string;
  fromVerseId: number;
  toVerseId: number;
  ease: number; // >= 1.3
  intervalDays: number;
  reps: number;
  lapses: number;
  dueAt: number; // epoch ms
};

const DAY = 86_400_000;

export function newCard(id: string, fromVerseId: number, toVerseId: number, now: number): Card {
  return { id, fromVerseId, toVerseId, ease: 2.5, intervalDays: 0, reps: 0, lapses: 0, dueAt: now };
}

export function review(card: Card, grade: Grade, now: number): Card {
  if (grade === 0) {
    return {
      ...card,
      reps: 0,
      lapses: card.lapses + 1,
      ease: Math.max(1.3, card.ease - 0.2),
      intervalDays: 1,
      dueAt: now + DAY,
    };
  }
  const ease = Math.max(1.3, card.ease + [0, -0.15, 0, 0.15][grade]);
  let interval: number;
  if (card.reps === 0) interval = grade === 3 ? 3 : 1;
  else if (card.reps === 1) interval = grade === 1 ? 3 : 6;
  else interval = Math.round(card.intervalDays * (grade === 1 ? 1.2 : ease) * (grade === 3 ? 1.3 : 1));
  interval = Math.max(1, interval);
  return { ...card, ease, reps: card.reps + 1, intervalDays: interval, dueAt: now + interval * DAY };
}

/** Cards due now, the weakest (most lapses, oldest due) first. */
export function dueCards(cards: readonly Card[], now: number): Card[] {
  return cards
    .filter((c) => c.dueAt <= now)
    .sort((a, b) => b.lapses - a.lapses || a.dueAt - b.dueAt);
}
