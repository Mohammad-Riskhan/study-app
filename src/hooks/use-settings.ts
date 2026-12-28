import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo } from 'react';
import { AppState } from 'react-native';

import { applyTheme } from '@/platform/appearance';
import { getPermission, openPhoneSettings, requestPermission } from '@/platform/notifications';
import { createSettingsRepository } from '@/repositories/settings.repository';
import type { Settings } from '@/types';

import { notifyWritten } from './data-changed';
import { useFocusedQuery } from './use-focused-query';

/** The student's settings. `settings` is undefined until loaded. */
export function useSettings() {
  const db = useSQLiteContext();
  const repository = useMemo(() => createSettingsRepository(db), [db]);
  const load = useCallback(async () => {
    const [settings, permission] = await Promise.all([repository.load(), getPermission()]);
    return { settings, permission };
  }, [repository]);
  const { data, error, reload, run } = useFocusedQuery(load);

  // Permission may have changed in the phone's settings or its own dialog.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void reload();
    });
    return () => subscription.remove();
  }, [reload]);

  return {
    settings: data?.settings,
    permission: data?.permission,
    error,
    reload,

    async change<Key extends keyof Settings>(key: Key, value: Settings[Key]): Promise<void> {
      if (!(await run(() => repository.save(key, value)))) return;
      if (key === 'theme') applyTheme(value as Settings['theme']);
      else notifyWritten({ mayAsk: value !== false });
    },

    /** Asks for permission, or opens the phone's settings if asking is no longer allowed. */
    async allowNotifications(): Promise<void> {
      if (data?.permission === 'blocked') return openPhoneSettings();
      await requestPermission();
      notifyWritten();
      await reload();
    },
  };
}
