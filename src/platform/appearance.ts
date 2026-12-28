import { Appearance } from 'react-native';

import type { ThemeChoice } from '@/types';

/** Sets the theme for the whole app, including the phone's own pickers and dialogs. */
export function applyTheme(theme: ThemeChoice): void {
  Appearance.setColorScheme(theme === 'system' ? 'auto' : theme);
}
