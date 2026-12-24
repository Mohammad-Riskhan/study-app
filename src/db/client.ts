import type { Database } from './database';
import { migrations } from './migrations';

export const DATABASE_NAME = 'study-planner.db';

/** Runs once each time the database opens, before the first screen renders. */
export async function prepareDatabase(db: Database): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL');
  // SQLite turns foreign keys off for every new connection.
  await db.execAsync('PRAGMA foreign_keys = ON');
  await migrate(db);
}

async function migrate(db: Database): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  if (current > migrations.length) {
    throw new Error(`Database version ${current} is newer than this app supports.`);
  }

  for (let version = current + 1; version <= migrations.length; version++) {
    // user_version is part of the transaction, so a failed step leaves both
    // the tables and the version unchanged.
    await db.withTransactionAsync(async () => {
      await db.execAsync(migrations[version - 1]);
      await db.execAsync(`PRAGMA user_version = ${version}`);
    });
  }
}
