// Versioned schema of the local database, tracked with PRAGMA user_version.
// Rules: never edit a migration that has shipped; append a new one instead.
// Each migration runs in the same transaction as its user_version bump.
import type { SqlDatabase } from './driver';

export type Migration = { version: number; description: string; sql: string };

export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    description: 'initial schema',
    sql: `
      CREATE TABLE reading_positions (
        key TEXT PRIMARY KEY NOT NULL,
        verse_id INTEGER NOT NULL,
        page INTEGER,
        scroll_offset REAL,
        updated_at INTEGER NOT NULL
      );
      CREATE TABLE bookmarks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        verse_id INTEGER NOT NULL,
        color TEXT NOT NULL,
        label TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE INDEX bookmarks_verse ON bookmarks (verse_id);
      CREATE TABLE notes (
        verse_id INTEGER PRIMARY KEY NOT NULL,
        body TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE TABLE srs_cards (
        id TEXT PRIMARY KEY NOT NULL,
        from_verse_id INTEGER NOT NULL,
        to_verse_id INTEGER NOT NULL,
        ease REAL NOT NULL,
        interval_days INTEGER NOT NULL,
        reps INTEGER NOT NULL,
        lapses INTEGER NOT NULL,
        due_at INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      );
      CREATE INDEX srs_cards_due ON srs_cards (due_at);
      CREATE TABLE reading_history (
        day TEXT NOT NULL,
        page INTEGER NOT NULL,
        read_at INTEGER NOT NULL,
        PRIMARY KEY (day, page)
      );
      CREATE TABLE settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
    `,
  },
];

export const SCHEMA_VERSION = MIGRATIONS[MIGRATIONS.length - 1].version;

export async function getSchemaVersion(db: SqlDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
  if (row === null) throw new Error('Could not read the database schema version');
  return row.user_version;
}

/**
 * Brings the database to the latest schema. Safe to call on every start.
 * Throws (and leaves data untouched) if the database is newer than this app.
 */
export async function migrate(
  db: SqlDatabase,
  migrations: readonly Migration[] = MIGRATIONS,
): Promise<number> {
  // Connection settings must be applied outside a transaction.
  await db.execAsync('PRAGMA foreign_keys = ON;');
  const target = migrations.length ? migrations[migrations.length - 1].version : 0;
  let current = await getSchemaVersion(db);
  if (current > target) {
    throw new Error(`Database schema v${current} is newer than this app supports (v${target})`);
  }
  for (const m of migrations) {
    if (m.version <= current) continue;
    if (!Number.isInteger(m.version) || m.version !== current + 1) {
      throw new Error(`Migrations must be consecutive: expected v${current + 1}, got v${m.version}`);
    }
    await db.withTransactionAsync(async () => {
      await db.execAsync(m.sql);
      await db.execAsync(`PRAGMA user_version = ${m.version}`);
    });
    current = m.version;
  }
  return current;
}
