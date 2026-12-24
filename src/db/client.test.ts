import { openTestDatabase } from '@/testing/test-database';

import { prepareDatabase } from './client';
import { migrations } from './migrations';

const version = async (db: ReturnType<typeof openTestDatabase>) =>
  (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version;

describe('prepareDatabase', () => {
  it('brings a new database to the latest version', async () => {
    const db = openTestDatabase();
    await prepareDatabase(db);
    expect(await version(db)).toBe(migrations.length);
  });

  it('keeps data when the app opens again', async () => {
    const db = openTestDatabase();
    await prepareDatabase(db);
    await db.runAsync("INSERT INTO subjects VALUES ('s1', 'Physics', '#000', 'now', 'now')");
    await prepareDatabase(db);
    expect(await db.getAllAsync('SELECT id FROM subjects')).toHaveLength(1);
  });

  it('upgrades a version 1 database without losing data', async () => {
    const db = openTestDatabase();
    await db.execAsync(migrations[0]);
    await db.execAsync('PRAGMA user_version = 1');
    await db.runAsync("INSERT INTO subjects VALUES ('s1', 'Physics', '#000', 'now', 'now')");
    await prepareDatabase(db);
    expect(await version(db)).toBe(migrations.length);
    expect(await db.getAllAsync('SELECT id FROM subjects')).toHaveLength(1);
  });

  it('refuses a database from a newer app version', async () => {
    const db = openTestDatabase();
    await db.execAsync('PRAGMA user_version = 999');
    await expect(prepareDatabase(db)).rejects.toThrow('newer than this app supports');
  });
});
