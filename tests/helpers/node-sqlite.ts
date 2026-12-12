// Test adapter: exposes Node's built-in SQLite (node:sqlite) through the SqlDatabase
// interface that expo-sqlite implements on device.
import { DatabaseSync } from 'node:sqlite';
import type { SqlDatabase, SqlRunResult, SqlValue } from '../../src/core/db/driver';

export function openMemoryDatabase(): SqlDatabase & { close(): void } {
  const db = new DatabaseSync(':memory:');
  let inTransaction = false;
  return {
    async execAsync(source: string) {
      db.exec(source);
    },
    async runAsync(source: string, params: SqlValue[]): Promise<SqlRunResult> {
      const r = db.prepare(source).run(...params);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    async getFirstAsync<T>(source: string, params: SqlValue[]) {
      const row = db.prepare(source).get(...params);
      return row === undefined ? null : ({ ...row } as T);
    },
    async getAllAsync<T>(source: string, params: SqlValue[]) {
      return db.prepare(source).all(...params).map((r) => ({ ...r }) as T);
    },
    async withTransactionAsync(task: () => Promise<void>) {
      if (inTransaction) throw new Error('Nested transactions are not supported');
      inTransaction = true;
      db.exec('BEGIN');
      try {
        await task();
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      } finally {
        inTransaction = false;
      }
    },
    close() {
      db.close();
    },
  };
}
