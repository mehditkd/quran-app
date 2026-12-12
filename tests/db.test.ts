import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openMemoryDatabase } from './helpers/node-sqlite';
import { MIGRATIONS, SCHEMA_VERSION, getSchemaVersion, migrate, type Migration } from '../src/core/db/migrations';
import * as repo from '../src/core/db/repositories';
import { getVerse, TOTAL_VERSES } from '../src/core/quran';
import { newCard, review, dueCards } from '../src/core/srs';

const DAY = 86_400_000;
let db: ReturnType<typeof openMemoryDatabase>;

beforeEach(async () => {
  db = openMemoryDatabase();
  await migrate(db);
});
afterEach(() => db.close());

describe('migrations', () => {
  it('creates every table and sets user_version', async () => {
    expect(await getSchemaVersion(db)).toBe(SCHEMA_VERSION);
    const tables = (await db.getAllAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name", [])).map((t) => t.name);
    expect(tables).toEqual(['bookmarks', 'notes', 'reading_history', 'reading_positions', 'settings', 'srs_cards']);
  });

  it('is idempotent and keeps data on re-run', async () => {
    await repo.setSetting(db, 'theme', 'sepia');
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    expect(await repo.getSetting(db, 'theme', 'light')).toBe('sepia');
  });

  it('upgrades an older database without losing rows', async () => {
    const fresh = openMemoryDatabase();
    await migrate(fresh, MIGRATIONS.slice(0, 1));
    await repo.setSetting(fresh, 'fontSize', 28);
    const v2: Migration = { version: 2, description: 'test', sql: 'ALTER TABLE settings ADD COLUMN extra TEXT;' };
    expect(await migrate(fresh, [...MIGRATIONS.slice(0, 1), v2])).toBe(2);
    expect(await repo.getSetting(fresh, 'fontSize', 0)).toBe(28);
    fresh.close();
  });

  it('rolls back a failing migration entirely', async () => {
    const broken: Migration = { version: SCHEMA_VERSION + 1, description: 'broken', sql: 'CREATE TABLE tmp_x (a INTEGER); INSERT INTO nope VALUES (1);' };
    await expect(migrate(db, [...MIGRATIONS, broken])).rejects.toThrow();
    expect(await getSchemaVersion(db)).toBe(SCHEMA_VERSION);
    const tmp = await db.getFirstAsync("SELECT name FROM sqlite_master WHERE name = 'tmp_x'", []);
    expect(tmp).toBeNull();
  });

  it('refuses a database newer than the app', async () => {
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION + 5}`);
    await expect(migrate(db)).rejects.toThrow(/newer/);
  });

  it('refuses non-consecutive migrations', async () => {
    const gap: Migration = { version: SCHEMA_VERSION + 2, description: 'gap', sql: 'SELECT 1;' };
    await expect(migrate(db, [...MIGRATIONS, gap])).rejects.toThrow(/consecutive/);
  });
});

describe('reading positions', () => {
  it('saves, overwrites and restores the exact position', async () => {
    const v = getVerse(2, 255);
    expect(await repo.getPosition(db, 'last')).toBeNull();
    await repo.savePosition(db, { key: 'last', verseId: 1, page: 1, scrollOffset: 0, updatedAt: 1 });
    await repo.savePosition(db, { key: 'last', verseId: v.id, page: v.page, scrollOffset: 1234.5, updatedAt: 2 });
    expect(await repo.getPosition(db, 'last')).toEqual({ key: 'last', verseId: v.id, page: v.page, scrollOffset: 1234.5, updatedAt: 2 });
  });

  it('keeps one position per key', async () => {
    await repo.savePosition(db, { key: 'mushaf', verseId: 10, page: 2, scrollOffset: null, updatedAt: 1 });
    await repo.savePosition(db, { key: 'verse', verseId: 20, page: null, scrollOffset: 50, updatedAt: 1 });
    expect((await repo.getPosition(db, 'mushaf'))?.verseId).toBe(10);
    expect((await repo.getPosition(db, 'verse'))?.verseId).toBe(20);
  });

  it('rejects invalid verse ids and pages', async () => {
    await expect(repo.savePosition(db, { key: 'last', verseId: 0, page: 1, scrollOffset: 0, updatedAt: 1 })).rejects.toThrow(RangeError);
    await expect(repo.savePosition(db, { key: 'last', verseId: TOTAL_VERSES + 1, page: 1, scrollOffset: 0, updatedAt: 1 })).rejects.toThrow(RangeError);
    await expect(repo.savePosition(db, { key: 'last', verseId: 1, page: 605, scrollOffset: 0, updatedAt: 1 })).rejects.toThrow(RangeError);
  });
});

describe('bookmarks', () => {
  it('allows several bookmarks on the same verse and page', async () => {
    const v = getVerse(2, 255);
    const a = await repo.addBookmark(db, { verseId: v.id, color: '#c0392b', label: '  Révision  ' }, 1);
    const b = await repo.addBookmark(db, { verseId: v.id, color: '#2980b9' }, 2);
    expect(a.id).not.toBe(b.id);
    expect(a.label).toBe('Révision');
    expect(b.label).toBeNull();
    const inRange = await repo.bookmarksInRange(db, v.id, v.id);
    expect(inRange.map((x) => x.color)).toEqual(['#c0392b', '#2980b9']);
    expect((await repo.listBookmarks(db)).map((x) => x.id)).toEqual([b.id, a.id]);
  });

  it('updates and deletes', async () => {
    const a = await repo.addBookmark(db, { verseId: 5, color: '#000000', label: 'x' }, 1);
    expect(await repo.updateBookmark(db, a.id, { color: '#ffffff' }, 5)).toBe(true);
    let [saved] = await repo.listBookmarks(db);
    expect(saved).toMatchObject({ color: '#ffffff', label: 'x', updatedAt: 5, createdAt: 1 });
    await repo.updateBookmark(db, a.id, { label: null }, 6);
    [saved] = await repo.listBookmarks(db);
    expect(saved.label).toBeNull();
    expect(await repo.updateBookmark(db, 999, { color: '#ffffff' }, 6)).toBe(false);
    expect(await repo.deleteBookmark(db, a.id)).toBe(true);
    expect(await repo.deleteBookmark(db, a.id)).toBe(false);
    expect(await repo.listBookmarks(db)).toEqual([]);
  });

  it('validates color and verse', async () => {
    await expect(repo.addBookmark(db, { verseId: 1, color: 'red' }, 1)).rejects.toThrow(RangeError);
    await expect(repo.addBookmark(db, { verseId: 9999, color: '#000000' }, 1)).rejects.toThrow(RangeError);
  });
});

describe('notes', () => {
  it('creates, edits (keeping createdAt), lists and deletes with a blank body', async () => {
    await repo.setNote(db, 7, 'Première note', 1);
    await repo.setNote(db, 7, "Note modifiée, avec 'apostrophes'", 3);
    await repo.setNote(db, 8, 'Autre', 2);
    expect(await repo.getNote(db, 7)).toEqual({ verseId: 7, body: "Note modifiée, avec 'apostrophes'", createdAt: 1, updatedAt: 3 });
    expect((await repo.listNotes(db)).map((n) => n.verseId)).toEqual([7, 8]);
    await repo.setNote(db, 7, '   ', 4);
    expect(await repo.getNote(db, 7)).toBeNull();
  });
});

describe('srs cards', () => {
  it('round-trips cards through review() and lists due ones weakest first', async () => {
    const from = getVerse(67, 1).id;
    const to = getVerse(67, 30).id;
    let c = newCard('mulk', from, to, 0);
    await repo.saveCard(db, c, 0);
    c = review(c, 2, 0);
    await repo.saveCard(db, c, 0);
    expect(await repo.getCard(db, 'mulk')).toEqual(c);

    const weak = { ...newCard('weak', 1, 7, 0), lapses: 3 };
    const later = { ...newCard('later', 8, 20, 0), dueAt: 30 * DAY };
    await repo.saveCard(db, weak, 0);
    await repo.saveCard(db, later, 0);
    const all = await repo.listCards(db);
    expect(all.map((x) => x.id)).toEqual(['weak', 'later', 'mulk']);
    const due = await repo.listDueCards(db, 2 * DAY);
    expect(due.map((x) => x.id)).toEqual(dueCards(all, 2 * DAY).map((x) => x.id));
    expect(due.map((x) => x.id)).toEqual(['weak', 'mulk']);
    expect(await repo.deleteCard(db, 'weak')).toBe(true);
    expect(await repo.getCard(db, 'weak')).toBeNull();
  });

  it('rejects reversed ranges', async () => {
    await expect(repo.saveCard(db, newCard('bad', 10, 5, 0), 0)).rejects.toThrow(RangeError);
  });
});

describe('reading history', () => {
  it('records distinct pages per day and feeds streaks', async () => {
    await repo.recordPageRead(db, 1, '2026-12-10', 1);
    await repo.recordPageRead(db, 2, '2026-12-10', 2);
    await repo.recordPageRead(db, 2, '2026-12-10', 3); // same page, same day: ignored
    await repo.recordPageRead(db, 2, '2026-12-11', 4); // re-read another day
    await repo.recordPageRead(db, 3, '2026-12-12', 5);
    expect(await repo.pagesReadOn(db, '2026-12-10')).toEqual([1, 2]);
    expect(await repo.pagesReadSince(db)).toEqual([1, 2, 3]);
    expect(await repo.pagesReadSince(db, '2026-12-11')).toEqual([2, 3]);
    expect([...(await repo.activeDays(db))]).toEqual(['2026-12-10', '2026-12-11', '2026-12-12']);
  });

  it('validates page and day', async () => {
    await expect(repo.recordPageRead(db, 0, '2026-12-10', 1)).rejects.toThrow(RangeError);
    await expect(repo.recordPageRead(db, 1, '10/12/2026', 1)).rejects.toThrow(RangeError);
  });

  it('localDay uses the local calendar date', () => {
    expect(repo.localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('settings', () => {
  it('stores JSON values with fallback', async () => {
    expect(await repo.getSetting(db, 'theme', 'light')).toBe('light');
    await repo.setSetting(db, 'theme', 'night');
    await repo.setSetting(db, 'reciter', { id: 'husary', speed: 1.25 });
    await repo.setSetting(db, 'theme', 'sepia');
    expect(await repo.getSetting(db, 'theme', 'light')).toBe('sepia');
    expect(await repo.getSetting(db, 'reciter', null)).toEqual({ id: 'husary', speed: 1.25 });
    await repo.deleteSetting(db, 'theme');
    expect(await repo.getSetting(db, 'theme', 'light')).toBe('light');
  });

  it('falls back on corrupt values', async () => {
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['broken', '{not json']);
    expect(await repo.getSetting(db, 'broken', 42)).toBe(42);
  });
});
