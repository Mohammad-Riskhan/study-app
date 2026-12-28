import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';
import { Appearance } from 'react-native';

import SettingsScreen from '@/app/(tabs)/settings';
import RootLayout from '@/app/_layout';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { createSettingsRepository } from '@/repositories/settings.repository';
import { startApp } from '@/use-cases/start-app';

import { openTestDatabase } from './test-database';

const routes = { _layout: RootLayout, '(tabs)/settings': SettingsScreen };

let mockDb: Database;

jest.mock('expo-sqlite', () => ({
  SQLiteProvider: ({ children }: PropsWithChildren) => children,
  useSQLiteContext: () => mockDb,
}));

const setColorScheme = jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});

beforeEach(async () => {
  setColorScheme.mockClear();
  mockDb = openTestDatabase();
  await prepareDatabase(mockDb);
});

it('changes the theme and uses it the next time the app opens', async () => {
  await renderRouter(routes, { initialUrl: '/settings' });
  await screen.findByRole('radio', { name: 'Same as phone', checked: true });
  await fireEvent.press(screen.getByRole('radio', { name: 'Dark' }));
  await screen.findByRole('radio', { name: 'Dark', checked: true });
  expect(setColorScheme).toHaveBeenLastCalledWith('dark');

  setColorScheme.mockClear();
  await startApp(mockDb);
  expect(setColorScheme).toHaveBeenCalledWith('dark');

  await createSettingsRepository(mockDb).save('theme', 'system');
  await startApp(mockDb);
  expect(setColorScheme).toHaveBeenLastCalledWith('auto');
});
