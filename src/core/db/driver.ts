// Minimal async SQL interface used by the data layer.
// expo-sqlite's SQLiteDatabase satisfies it structurally on device; tests use a
// node:sqlite adapter (tests/helpers/node-sqlite.ts). No React Native import here.

export type SqlValue = string | number | null;

export type SqlRunResult = { lastInsertRowId: number; changes: number };

export interface SqlDatabase {
  /** Runs trusted, static SQL (may contain several statements). Never pass user data. */
  execAsync(source: string): Promise<void>;
  runAsync(source: string, params: SqlValue[]): Promise<SqlRunResult>;
  getFirstAsync<T>(source: string, params: SqlValue[]): Promise<T | null>;
  getAllAsync<T>(source: string, params: SqlValue[]): Promise<T[]>;
  /** Commits on success, rolls back if the task rejects. */
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}
