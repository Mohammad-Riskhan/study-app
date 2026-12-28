import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo } from 'react';

import { applyTheme } from '@/platform/appearance';
import { createSettingsRepository } from '@/repositories/settings.repository';
import type { Settings, ThemeChoice } from '@/types';

import { useFocusedQuery } from './use-focused-query';

/** The student's settings. `settings` is undefined until loaded. */
export function useSettings() {
  const db = useSQLiteContext();
  const repository = useMemo(() => createSettingsRepository(db), [db]);
  const load = useCallback(() => repository.load(), [repository]);
  const { data, error, reload, run } = useFocusedQuery<Settings>(load);

  return {
    settings: data,
    error,
    reload,
    async setTheme(theme: ThemeChoice) {
      if (await run(() => repository.save('theme', theme))) applyTheme(theme);
    },
  };
}
