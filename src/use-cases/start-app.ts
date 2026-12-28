import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { applyTheme } from '@/platform/appearance';
import { createSettingsRepository } from '@/repositories/settings.repository';

/** Runs before the first screen, so it already opens in the chosen theme. */
export async function startApp(db: Database): Promise<void> {
  await prepareDatabase(db);
  const { theme } = await createSettingsRepository(db).load();
  applyTheme(theme);
}
