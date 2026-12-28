import type { Settings } from '@/types';

/** Used until the student changes a setting. */
export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  taskReminders: true,
  examReminders: true,
  classReminders: false,
  morningSummary: false,
  morningTime: '06:00',
  hasSampleData: false,
};
