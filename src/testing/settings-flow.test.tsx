import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';
import { Alert, Appearance } from 'react-native';

import SettingsScreen from '@/app/(tabs)/settings';
import RootLayout from '@/app/_layout';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { pickTextFile, shareTextFile } from '@/platform/files';
import { createSettingsRepository } from '@/repositories/settings.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { startApp } from '@/use-cases/start-app';

import { openTestDatabase } from './test-database';

const routes = { _layout: RootLayout, '(tabs)/settings': SettingsScreen };

let mockDb: Database;

jest.mock('expo-sqlite', () => ({
  SQLiteProvider: ({ children }: PropsWithChildren) => children,
  useSQLiteContext: () => mockDb,
}));

jest.mock('expo-crypto', () => ({ randomUUID: () => jest.requireActual('crypto').randomUUID() }));
jest.mock('@/platform/files');

const alert = jest.spyOn(Alert, 'alert');
/** Presses a button in the latest dialog. */
const answer = (label: string) =>
  act(async () => {
    alert.mock.lastCall?.[2]?.find(({ text }) => text === label)?.onPress?.();
  });

const setColorScheme = jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});

beforeEach(async () => {
  setColorScheme.mockClear();
  alert.mockReset();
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

const subjectNames = async () =>
  (await createSubjectRepository(mockDb).list()).map(({ name }) => name);

it('backs up, deletes everything, then restores the backup', async () => {
  await createSubjectRepository(mockDb).create({ name: 'Physics', color: '#3B82F6' });
  await createSettingsRepository(mockDb).save('theme', 'dark');
  await renderRouter(routes, { initialUrl: '/settings' });
  await fireEvent.press(await screen.findByText('Export a backup'));
  await waitFor(() => expect(shareTextFile).toHaveBeenCalled());
  const [fileName, text] = jest.mocked(shareTextFile).mock.lastCall!;
  expect(fileName).toMatch(/^study-planner-\d{4}-\d{2}-\d{2}\.json$/);

  await fireEvent.press(screen.getByText('Delete all data'));
  expect(await subjectNames()).toEqual(['Physics']);
  await answer('Delete everything');
  await screen.findByText('Everything was deleted.');
  expect(await subjectNames()).toEqual([]);
  await createSettingsRepository(mockDb).save('theme', 'light');

  jest.mocked(pickTextFile).mockResolvedValue({ text });
  await fireEvent.press(screen.getByText('Restore a backup'));
  await waitFor(() => expect(alert.mock.lastCall?.[0]).toBe('Replace everything?'));
  expect(alert.mock.lastCall?.[1]).toContain('1 subject, 0 tasks and 0 exams');
  expect(await subjectNames()).toEqual([]);
  await answer('Replace');
  await screen.findByText('Your backup is restored.');
  expect(await subjectNames()).toEqual(['Physics']);
  expect(setColorScheme).toHaveBeenLastCalledWith('dark');
});

it('refuses a file that is not a backup, and does nothing when cancelled', async () => {
  await renderRouter(routes, { initialUrl: '/settings' });
  jest.mocked(pickTextFile).mockResolvedValue(null);
  await fireEvent.press(await screen.findByText('Restore a backup'));
  expect(screen.queryByRole('alert')).toBeNull();

  jest.mocked(pickTextFile).mockResolvedValue({ text: '{"photos": []}' });
  await fireEvent.press(screen.getByText('Restore a backup'));
  await screen.findByText('This file is not a Study Planner backup.');
  expect(alert).not.toHaveBeenCalled();
});
