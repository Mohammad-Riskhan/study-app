import { DEFAULT_SETTINGS } from '@/constants/settings';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { openTestDatabase } from '@/testing/test-database';

import { createSettingsRepository } from './settings.repository';

let db: Database;

beforeEach(async () => {
  db = openTestDatabase();
  await prepareDatabase(db);
});

it('starts with the defaults and keeps the latest value', async () => {
  const settings = createSettingsRepository(db);
  expect(await settings.load()).toEqual(DEFAULT_SETTINGS);
  await settings.save('theme', 'dark');
  await settings.save('theme', 'light');
  expect(await settings.load()).toEqual({ ...DEFAULT_SETTINGS, theme: 'light' });
});

it('ignores unknown settings and values it cannot use', async () => {
  await db.runAsync(
    "INSERT INTO settings VALUES ('theme', '\"purple\"'), ('old', 'true'), ('broken', '{')"
  );
  expect(await createSettingsRepository(db).load()).toEqual(DEFAULT_SETTINGS);
});
