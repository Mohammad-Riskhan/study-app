import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';
import { Alert } from 'react-native';

import RootLayout from '@/app/_layout';
import EditSubjectScreen from '@/app/subjects/[id]/edit';
import SubjectScreen from '@/app/subjects/[id]/index';
import SubjectsScreen from '@/app/subjects/index';
import NewSubjectScreen from '@/app/subjects/new';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';

import { openTestDatabase } from './test-database';

// Passed as components because loading them by path can create a second copy
// of React on Windows, where drive letters may differ in case.
const routes = {
  _layout: RootLayout,
  '(tabs)/index': () => null,
  'subjects/index': SubjectsScreen,
  'subjects/new': NewSubjectScreen,
  'subjects/[id]/index': SubjectScreen,
  'subjects/[id]/edit': EditSubjectScreen,
};

let mockDb: Database;

jest.mock('expo-sqlite', () => ({
  SQLiteProvider: ({ children }: PropsWithChildren) => children,
  useSQLiteContext: () => mockDb,
}));

jest.mock('expo-crypto', () => ({ randomUUID: () => jest.requireActual('crypto').randomUUID() }));

beforeEach(async () => {
  mockDb = openTestDatabase();
  await prepareDatabase(mockDb);
});

async function addPhysics() {
  await fireEvent.press(await screen.findByText('Add subject'));
  await fireEvent.changeText(await screen.findByLabelText('Subject name'), ' Physics ');
  await fireEvent.press(screen.getAllByText('Add subject').at(-1)!);
  await waitFor(() => expect(screen).toHavePathname('/subjects'));
}

it('adds a subject and its units, rates one, and shows the counts', async () => {
  await renderRouter(routes, { initialUrl: '/subjects' });
  await screen.findByText('No subjects yet');
  await addPhysics();

  await fireEvent.press(await screen.findByText('Physics'));
  await fireEvent.changeText(
    await screen.findByLabelText('Units to add, one per line'),
    '1. Mechanics\n2. Waves'
  );
  await fireEvent.press(await screen.findByText('Add 2 units'));
  await fireEvent.press(await screen.findByLabelText('Weak, Mechanics'));

  await waitFor(() => expect(screen.getByLabelText('Weak, Mechanics')).toBeChecked());
  expect(
    await mockDb.getAllAsync('SELECT name, confidence FROM units ORDER BY position')
  ).toEqual([
    { name: 'Mechanics', confidence: 'weak' },
    { name: 'Waves', confidence: 'okay' },
  ]);
  await act(async () => router.back());
  await screen.findByText('2 units · 1 weak');
});

it('explains a duplicate name and keeps the form open', async () => {
  await renderRouter(routes, { initialUrl: '/subjects' });
  await addPhysics();

  await fireEvent.press(await screen.findByText('Add subject'));
  await fireEvent.changeText(await screen.findByLabelText('Subject name'), 'physics');
  await fireEvent.press(screen.getAllByText('Add subject').at(-1)!);

  await screen.findByText('You already have a subject called "physics".');
  expect(screen).toHavePathname('/subjects/new');
});

it('deletes a subject only after confirmation', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await renderRouter(routes, { initialUrl: '/subjects' });
  await addPhysics();
  await fireEvent.press(await screen.findByText('Physics'));
  await fireEvent.press(await screen.findByText('Delete subject'));
  expect(await mockDb.getAllAsync('SELECT * FROM subjects')).toHaveLength(1);

  const buttons = alert.mock.calls[0][2]!;
  await act(async () => buttons.find((button) => button.text === 'Delete')!.onPress!());

  await screen.findByText('No subjects yet');
  expect(await mockDb.getAllAsync('SELECT * FROM subjects')).toHaveLength(0);
});
