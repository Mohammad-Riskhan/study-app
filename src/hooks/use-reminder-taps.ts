import { type Href, useRouter } from 'expo-router';
import { useEffect } from 'react';

import { onReminderTap } from '@/platform/notifications';

/** Opens the right screen when a reminder is tapped. */
export function useReminderTaps(): void {
  // The imported `router` throws if a tap opened the app and rendering has not finished.
  const router = useRouter();
  useEffect(() => onReminderTap((url) => router.navigate(url as Href)), [router]);
}
