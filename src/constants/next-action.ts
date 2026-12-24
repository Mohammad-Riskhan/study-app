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

export const EXAM_TIME_POINTS = {
  within1Day: 90,
  within3Days: 70,
  within7Days: 50,
  within14Days: 30,
  later: 10,
} as const;

export const BEHIND_PLAN_POINTS = 15;

/** The item can be finished before the next class. */
export const FITS_FREE_TIME_POINTS = 10;

/** The item matches the subject of the current self-study slot. */
export const STUDY_SLOT_POINTS = 15;

export const UNIT_ESTIMATE_MINUTES = 45;

/** A class this close is shown instead of anything else. */
export const CLASS_SOON_MINUTES = 15;

/** How long "Not now" hides an item. */
export const SNOOZE_HOURS = 2;
