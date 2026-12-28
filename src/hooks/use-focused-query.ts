import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { notifyWritten, onDataChanged } from './data-changed';

/** Runs a write and reports failures. See `run` in useFocusedQuery. */
export type RunWrite = (write: () => Promise<void>, reloadAfter?: boolean) => Promise<boolean>;

/**
 * Loads data when the screen gains focus and after each write.
 * `load` must be memoised, or the query repeats on every render.
 */
export function useFocusedQuery<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setData(await load());
      setError(null);
    } catch (cause) {
      console.error(cause);
      setError('Could not load your data.');
    }
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void reload();
      return onDataChanged(() => void reload());
    }, [reload])
  );

  /**
   * Runs a write, then reloads. Resolves to false if the write failed.
   * Pass `reloadAfter: false` when the write removes what the screen shows.
   */
  const run = useCallback(
    async (write: () => Promise<void>, reloadAfter = true): Promise<boolean> => {
      try {
        await write();
      } catch (cause) {
        console.error(cause);
        setError('Could not save that change. Please try again.');
        return false;
      }
      notifyWritten();
      if (reloadAfter) await reload();
      return true;
    },
    [reload]
  );

  return { data, error, isLoading: data === undefined && error === null, reload, run };
}
