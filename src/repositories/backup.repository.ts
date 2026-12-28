import { BACKUP_TABLES } from '@/constants/backup';
import type { Database } from '@/db/database';
import type { BackupRow, BackupTables, TableColumns } from '@/types';

/** Reads and replaces whole tables. Table names come from BACKUP_TABLES only. */
export function createBackupRepository(db: Database) {
  /** Run inside a transaction. */
  async function clear(tables: readonly string[]): Promise<void> {
    for (const table of [...tables].reverse()) await db.runAsync(`DELETE FROM ${table}`);
  }

  return {
    async version(): Promise<number> {
      const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
      return row?.user_version ?? 0;
    },

    async columns(): Promise<TableColumns> {
      const result: TableColumns = {};
      for (const table of BACKUP_TABLES) {
        const rows = await db.getAllAsync<{
          name: string;
          type: string;
          notnull: number;
          dflt_value: string | null;
        }>(`PRAGMA table_info(${table})`);
        result[table] = rows.map(({ name, type, notnull, dflt_value }) => ({
          name,
          type,
          isRequired: notnull === 1 && dflt_value === null,
        }));
      }
      return result;
    },

    async readAll(): Promise<BackupTables> {
      const result: BackupTables = {};
      // One transaction, so a write cannot land between two tables.
      await db.withTransactionAsync(async () => {
        for (const table of BACKUP_TABLES) {
          result[table] = await db.getAllAsync<BackupRow>(`SELECT * FROM ${table}`);
        }
      });
      return result;
    },

    /**
     * Replaces everything. The rows must have passed readBackup, which checks
     * column names. If the database refuses any row, nothing changes.
     */
    async replaceAll(tables: BackupTables): Promise<void> {
      await db.withTransactionAsync(async () => {
        await clear(BACKUP_TABLES);
        for (const table of BACKUP_TABLES) {
          for (const row of tables[table] ?? []) {
            const names = Object.keys(row);
            await db.runAsync(
              `INSERT INTO ${table} (${names.join(', ')})
               VALUES (${names.map(() => '?').join(', ')})`,
              ...Object.values(row)
            );
          }
        }
      });
    },

    /** Deletes all study data. Settings stay. */
    async deleteAll(): Promise<void> {
      await db.withTransactionAsync(() =>
        clear(BACKUP_TABLES.filter((table) => table !== 'settings'))
      );
    },
  };
}
