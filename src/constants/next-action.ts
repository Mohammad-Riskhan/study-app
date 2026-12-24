import type { Priority } from '@/types';

/** Points behind the Now card. See docs/spec.md, section 3.1. */
export const TASK_TIME_POINTS = {
  overdue: 100,
  today: 80,
  tomorrow: 60,
  within3Days: 40,
  within7Days: 20,
  later: 5,
} as const;

export const PRIORITY_POINTS: Record<Priority, number> = { high: 20, medium: 10, low: 0 };

/** How long "Not now" hides an item. */
export const SNOOZE_HOURS = 2;
