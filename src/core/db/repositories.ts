// Data-access functions for the local database. Pure TypeScript over SqlDatabase,
// so they run the same on device (expo-sqlite) and in tests (node:sqlite).
// Verse references are stored as global verse ids (1..6236), never as text.
import type { SqlDatabase } from './driver';
import { TOTAL_PAGES, TOTAL_VERSES } from '../quran';
import type { Card } from '../srs';

// ---------- validation ----------

function assertVerseId(id: number): void {
  if (!Number.isInteger(id) || id < 1 || id > TOTAL_VERSES) throw new RangeError(`Invalid verse id: ${id}`);
}

function assertPage(page: number): void {
  if (!Number.isInteger(page) || page < 1 || page > TOTAL_PAGES) throw new RangeError(`Invalid page: ${page}`);
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
function assertDay(day: string): void {
  if (!DAY_RE.test(day)) throw new RangeError(`Invalid day (expected YYYY-MM-DD): ${day}`);
}

/** The user's local calendar day (YYYY-MM-DD) for a timestamp. */
export function localDay(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

// ---------- reading positions ----------

export type ReadingPosition = {
  key: string; // e.g. 'last', 'mushaf', 'verse'
  verseId: number;
  page: number | null;
  scrollOffset: number | null;
  updatedAt: number;
};

type PositionRow = { key: string; verse_id: number; page: number | null; scroll_offset: number | null; updated_at: number };
const toPosition = (r: PositionRow): ReadingPosition => ({
  key: r.key,
  verseId: r.verse_id,
  page: r.page,
  scrollOffset: r.scroll_offset,
  updatedAt: r.updated_at,
});

export async function savePosition(db: SqlDatabase, pos: ReadingPosition): Promise<void> {
  assertVerseId(pos.verseId);
  if (pos.page !== null) assertPage(pos.page);
  await db.runAsync(
    `INSERT INTO reading_positions (key, verse_id, page, scroll_offset, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET verse_id = excluded.verse_id, page = excluded.page,
       scroll_offset = excluded.scroll_offset, updated_at = excluded.updated_at`,
    [pos.key, pos.verseId, pos.page, pos.scrollOffset, pos.updatedAt],
  );
}

export async function getPosition(db: SqlDatabase, key: string): Promise<ReadingPosition | null> {
  const row = await db.getFirstAsync<PositionRow>('SELECT * FROM reading_positions WHERE key = ?', [key]);
  return row ? toPosition(row) : null;
}

// ---------- bookmarks (several per page / verse allowed) ----------

export type Bookmark = {
  id: number;
  verseId: number;
  color: string; // #rrggbb
  label: string | null;
  createdAt: number;
  updatedAt: number;
};

type BookmarkRow = { id: number; verse_id: number; color: string; label: string | null; created_at: number; updated_at: number };
const toBookmark = (r: BookmarkRow): Bookmark => ({
  id: r.id,
  verseId: r.verse_id,
  color: r.color,
  label: r.label,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const COLOR_RE = /^#[0-9a-fA-F]{6}$/;
function assertColor(color: string): void {
  if (!COLOR_RE.test(color)) throw new RangeError(`Invalid color (expected #rrggbb): ${color}`);
}

export async function addBookmark(
  db: SqlDatabase,
  b: { verseId: number; color: string; label?: string | null },
  now: number,
): Promise<Bookmark> {
  assertVerseId(b.verseId);
  assertColor(b.color);
  const label = b.label?.trim() || null;
  const res = await db.runAsync(
    'INSERT INTO bookmarks (verse_id, color, label, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
    [b.verseId, b.color, label, now, now],
  );
  return { id: res.lastInsertRowId, verseId: b.verseId, color: b.color, label, createdAt: now, updatedAt: now };
}

export async function updateBookmark(
  db: SqlDatabase,
  id: number,
  patch: { color?: string; label?: string | null },
  now: number,
): Promise<boolean> {
  const current = await db.getFirstAsync<BookmarkRow>('SELECT * FROM bookmarks WHERE id = ?', [id]);
  if (!current) return false;
  const color = patch.color ?? current.color;
  assertColor(color);
  const label = patch.label === undefined ? current.label : patch.label?.trim() || null;
  await db.runAsync('UPDATE bookmarks SET color = ?, label = ?, updated_at = ? WHERE id = ?', [color, label, now, id]);
  return true;
}

export async function deleteBookmark(db: SqlDatabase, id: number): Promise<boolean> {
  const res = await db.runAsync('DELETE FROM bookmarks WHERE id = ?', [id]);
  return res.changes > 0;
}

/** All bookmarks, most recent first. */
export async function listBookmarks(db: SqlDatabase): Promise<Bookmark[]> {
  const rows = await db.getAllAsync<BookmarkRow>('SELECT * FROM bookmarks ORDER BY created_at DESC, id DESC', []);
  return rows.map(toBookmark);
}

/** Bookmarks on verses fromVerseId..toVerseId (inclusive), in Quran order. */
export async function bookmarksInRange(db: SqlDatabase, fromVerseId: number, toVerseId: number): Promise<Bookmark[]> {
  const rows = await db.getAllAsync<BookmarkRow>(
    'SELECT * FROM bookmarks WHERE verse_id BETWEEN ? AND ? ORDER BY verse_id, id',
    [fromVerseId, toVerseId],
  );
  return rows.map(toBookmark);
}

// ---------- personal notes (one per verse) ----------

export type Note = { verseId: number; body: string; createdAt: number; updatedAt: number };
type NoteRow = { verse_id: number; body: string; created_at: number; updated_at: number };
const toNote = (r: NoteRow): Note => ({ verseId: r.verse_id, body: r.body, createdAt: r.created_at, updatedAt: r.updated_at });

/** Creates or replaces the note of a verse. An empty (blank) body deletes the note. */
export async function setNote(db: SqlDatabase, verseId: number, body: string, now: number): Promise<void> {
  assertVerseId(verseId);
  if (!body.trim()) {
    await db.runAsync('DELETE FROM notes WHERE verse_id = ?', [verseId]);
    return;
  }
  await db.runAsync(
    `INSERT INTO notes (verse_id, body, created_at, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(verse_id) DO UPDATE SET body = excluded.body, updated_at = excluded.updated_at`,
    [verseId, body, now, now],
  );
}

export async function getNote(db: SqlDatabase, verseId: number): Promise<Note | null> {
  const row = await db.getFirstAsync<NoteRow>('SELECT * FROM notes WHERE verse_id = ?', [verseId]);
  return row ? toNote(row) : null;
}

/** All notes, most recently edited first. */
export async function listNotes(db: SqlDatabase): Promise<Note[]> {
  const rows = await db.getAllAsync<NoteRow>('SELECT * FROM notes ORDER BY updated_at DESC, verse_id', []);
  return rows.map(toNote);
}

// ---------- spaced-repetition cards (see src/core/srs.ts) ----------

type CardRow = {
  id: string;
  from_verse_id: number;
  to_verse_id: number;
  ease: number;
  interval_days: number;
  reps: number;
  lapses: number;
  due_at: number;
};
const toCard = (r: CardRow): Card => ({
  id: r.id,
  fromVerseId: r.from_verse_id,
  toVerseId: r.to_verse_id,
  ease: r.ease,
  intervalDays: r.interval_days,
  reps: r.reps,
  lapses: r.lapses,
  dueAt: r.due_at,
});

/** Inserts or updates a card (e.g. after review()). */
export async function saveCard(db: SqlDatabase, card: Card, now: number): Promise<void> {
  assertVerseId(card.fromVerseId);
  assertVerseId(card.toVerseId);
  if (card.fromVerseId > card.toVerseId) throw new RangeError('Card range is reversed');
  await db.runAsync(
    `INSERT INTO srs_cards (id, from_verse_id, to_verse_id, ease, interval_days, reps, lapses, due_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET from_verse_id = excluded.from_verse_id, to_verse_id = excluded.to_verse_id,
       ease = excluded.ease, interval_days = excluded.interval_days, reps = excluded.reps,
       lapses = excluded.lapses, due_at = excluded.due_at`,
    [card.id, card.fromVerseId, card.toVerseId, card.ease, card.intervalDays, card.reps, card.lapses, card.dueAt, now],
  );
}

export async function getCard(db: SqlDatabase, id: string): Promise<Card | null> {
  const row = await db.getFirstAsync<CardRow>('SELECT * FROM srs_cards WHERE id = ?', [id]);
  return row ? toCard(row) : null;
}

/** All cards in Quran order. */
export async function listCards(db: SqlDatabase): Promise<Card[]> {
  const rows = await db.getAllAsync<CardRow>('SELECT * FROM srs_cards ORDER BY from_verse_id, id', []);
  return rows.map(toCard);
}

/** Cards due at `now`, weakest first (same order as srs.dueCards). */
export async function listDueCards(db: SqlDatabase, now: number): Promise<Card[]> {
  const rows = await db.getAllAsync<CardRow>(
    'SELECT * FROM srs_cards WHERE due_at <= ? ORDER BY lapses DESC, due_at ASC',
    [now],
  );
  return rows.map(toCard);
}

export async function deleteCard(db: SqlDatabase, id: string): Promise<boolean> {
  const res = await db.runAsync('DELETE FROM srs_cards WHERE id = ?', [id]);
  return res.changes > 0;
}

// ---------- reading history (pages read per local day) ----------

/** Records that a page was read on a given local day. Re-reading the same page that day is a no-op. */
export async function recordPageRead(db: SqlDatabase, page: number, day: string, readAt: number): Promise<void> {
  assertPage(page);
  assertDay(day);
  await db.runAsync('INSERT OR IGNORE INTO reading_history (day, page, read_at) VALUES (?, ?, ?)', [day, page, readAt]);
}

/** Distinct pages read from `sinceDay` (inclusive) onward, ascending. Without `sinceDay`, all time. */
export async function pagesReadSince(db: SqlDatabase, sinceDay?: string): Promise<number[]> {
  if (sinceDay !== undefined) assertDay(sinceDay);
  const rows = await db.getAllAsync<{ page: number }>(
    'SELECT DISTINCT page FROM reading_history WHERE day >= ? ORDER BY page',
    [sinceDay ?? '0000-00-00'],
  );
  return rows.map((r) => r.page);
}

export async function pagesReadOn(db: SqlDatabase, day: string): Promise<number[]> {
  assertDay(day);
  const rows = await db.getAllAsync<{ page: number }>('SELECT page FROM reading_history WHERE day = ? ORDER BY page', [day]);
  return rows.map((r) => r.page);
}

/** Days with at least one page read (for streaks, see khatma.currentStreak). */
export async function activeDays(db: SqlDatabase): Promise<Set<string>> {
  const rows = await db.getAllAsync<{ day: string }>('SELECT DISTINCT day FROM reading_history ORDER BY day', []);
  return new Set(rows.map((r) => r.day));
}

// ---------- settings (JSON values) ----------

export async function getSetting<T>(db: SqlDatabase, key: string, fallback: T): Promise<T> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key]);
  if (!row) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return fallback;
  }
}

export async function setSetting(db: SqlDatabase, key: string, value: unknown): Promise<void> {
  const json = JSON.stringify(value);
  if (json === undefined) throw new TypeError(`Setting ${key} is not JSON-serializable`);
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, json],
  );
}

export async function deleteSetting(db: SqlDatabase, key: string): Promise<void> {
  await db.runAsync('DELETE FROM settings WHERE key = ?', [key]);
}
