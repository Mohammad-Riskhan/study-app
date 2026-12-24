import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { msUntilTomorrow } from '@/utils/date';

/** The current date. Updates at midnight and when the app is reopened. */
export function useToday(): Date {
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const timer = setTimeout(() => setToday(new Date()), msUntilTomorrow(new Date()));
    return () => clearTimeout(timer);
  }, [today]);

  // Timers pause while the app is in the background, so check on return too.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(new Date());
    });
    return () => subscription.remove();
  }, []);

  return today;
}
