import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import type { Database } from '@/db/database';

/** An empty in-memory database running real SQLite, with expo-sqlite's methods. */
export function openTestDatabase(): Database {
  const sqlite = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });

  const db = {
    async execAsync(sql: string) {
      sqlite.exec(sql);
    },
    async getAllAsync(sql: string, ...params: SQLInputValue[]) {
      return sqlite.prepare(sql).all(...params);
    },
    async getFirstAsync(sql: string, ...params: SQLInputValue[]) {
      return sqlite.prepare(sql).get(...params) ?? null;
    },
    async runAsync(sql: string, ...params: SQLInputValue[]) {
      const { changes, lastInsertRowid } = sqlite.prepare(sql).run(...params);
      return { changes: Number(changes), lastInsertRowId: Number(lastInsertRowid) };
    },
    async withTransactionAsync(task: () => Promise<void>) {
      sqlite.exec('BEGIN');
      try {
        await task();
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };
  return db as unknown as Database;
}
