import type { Database } from '@/db/database';
import { readSettings } from '@/services/settings';
import type { Settings } from '@/types';

export function createSettingsRepository(db: Database) {
  return {
    async load(): Promise<Settings> {
      const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT * FROM settings');
      return readSettings(Object.fromEntries(rows.map(({ key, value }) => [key, parse(value)])));
    },

    async save<Key extends keyof Settings>(key: Key, value: Settings[Key]): Promise<void> {
      await db.runAsync(
        `INSERT INTO settings (key, value) VALUES (?, ?)
         ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
        key,
        JSON.stringify(value)
      );
    },
  };
}

/** A damaged value counts as missing, so one bad setting cannot stop the app opening. */
function parse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}
