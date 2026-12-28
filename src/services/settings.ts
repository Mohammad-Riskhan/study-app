import { DEFAULT_SETTINGS } from '@/constants/settings';
import type { Settings } from '@/types';

const THEMES: unknown[] = ['system', 'light', 'dark'] satisfies Settings['theme'][];

const isBoolean = (value: unknown) => typeof value === 'boolean';

/** Checks saved settings. Anything missing or not understood gets its default. */
export function readSettings(saved: Record<string, unknown>): Settings {
  const isValid: { [Key in keyof Settings]: (value: unknown) => boolean } = {
    theme: (value) => THEMES.includes(value),
    taskReminders: isBoolean,
    examReminders: isBoolean,
    classReminders: isBoolean,
    morningSummary: isBoolean,
    hasSampleData: isBoolean,
    morningTime: (value) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value),
  };
  const valid = Object.entries(isValid)
    .filter(([key, check]) => check(saved[key]))
    .map(([key]) => [key, saved[key]]);
  return { ...DEFAULT_SETTINGS, ...Object.fromEntries(valid) };
}
