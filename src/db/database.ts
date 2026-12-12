// Opens the app's local database once (expo-sqlite) and brings it to the latest schema.
// Screens should call getDatabase() and pass the result to src/core/db/repositories.ts.
import { openDatabaseAsync } from 'expo-sqlite';
import type { SqlDatabase } from '../core/db/driver';
import { migrate } from '../core/db/migrations';

export const DATABASE_NAME = 'quran-app.db';

let opening: Promise<SqlDatabase> | null = null;

async function open(): Promise<SqlDatabase> {
  const db = await openDatabaseAsync(DATABASE_NAME);
  // WAL must be set outside a transaction; ignore failure where unsupported (web).
  try {
    await db.execAsync('PRAGMA journal_mode = WAL;');
  } catch {
    // keep the default journal mode
  }
  const sql: SqlDatabase = db;
  await migrate(sql);
  return sql;
}

/** Shared, migrated database. A failed open is retried on the next call. */
export function getDatabase(): Promise<SqlDatabase> {
  if (!opening) {
    opening = open().catch((e) => {
      opening = null;
      throw e;
    });
  }
  return opening;
}
