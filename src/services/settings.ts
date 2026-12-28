import { DEFAULT_SETTINGS } from '@/constants/settings';
import type { Settings } from '@/types';

const THEMES: unknown[] = ['system', 'light', 'dark'] satisfies Settings['theme'][];

/** Checks saved settings. Anything missing or not understood gets its default. */
export function readSettings(saved: Record<string, unknown>): Settings {
  const isValid: { [Key in keyof Settings]: (value: unknown) => boolean } = {
    theme: (value) => THEMES.includes(value),
  };
  const valid = Object.entries(isValid)
    .filter(([key, check]) => check(saved[key]))
    .map(([key]) => [key, saved[key]]);
  return { ...DEFAULT_SETTINGS, ...Object.fromEntries(valid) };
}
