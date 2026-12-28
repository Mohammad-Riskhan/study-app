import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const MINUTE = 60_000;

/**
 * The current time. Updates every minute and when the app is reopened. A
 * countdown can ask for a shorter `step` in milliseconds.
 */
export function useNow(step = MINUTE): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    // Wait for the next full step, so deadlines and midnight are on time.
    const timer = setTimeout(() => setNow(new Date()), step - (now.getTime() % step));
    return () => clearTimeout(timer);
  }, [now, step]);

  // Timers pause while the app is in the background, so check on return too.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(new Date());
    });
    return () => subscription.remove();
  }, []);

  return now;
}
