import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { syncReminders } from '@/use-cases/sync-reminders';

import { onWritten } from './data-changed';

/** Updates the phone's reminders when the app opens or returns, and after every write. */
export function useReminderSync(): void {
  const db = useSQLiteContext();

  useEffect(() => {
    const sync = oneAtATime((mayAsk) => syncReminders(db, new Date(), mayAsk));
    void sync(false);
    const stopListening = onWritten(({ mayAsk }) => void sync(mayAsk));
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void sync(false);
    });
    return () => {
      stopListening();
      subscription.remove();
    };
  }, [db]);
}

/** Calls made during a run are joined into one more run, so two never overlap. */
function oneAtATime(task: (mayAsk: boolean) => Promise<void>) {
  let isRunning = false;
  let waiting: { mayAsk: boolean } | null = null;

  return async (mayAsk: boolean): Promise<void> => {
    waiting = { mayAsk: mayAsk || (waiting?.mayAsk ?? false) };
    if (isRunning) return;
    isRunning = true;
    while (waiting) {
      const next: { mayAsk: boolean } = waiting;
      waiting = null;
      try {
        await task(next.mayAsk);
      } catch (error) {
        // The saved data is safe; the next sync tries again.
        console.error(error);
      }
    }
    isRunning = false;
  };
}
