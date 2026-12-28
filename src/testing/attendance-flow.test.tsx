import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';

import TodayScreen from '@/app/(tabs)/index';
import TimetableScreen from '@/app/(tabs)/timetable';
import RootLayout from '@/app/_layout';
import EditSlotScreen from '@/app/slot/[id]';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { createMissedClassRepository } from '@/repositories/missed-class.repository';
import { createSlotRepository } from '@/repositories/slot.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { createTaskRepository } from '@/repositories/task.repository';

import { openTestDatabase } from './test-database';

const routes = {
  _layout: RootLayout,
  '(tabs)/index': TodayScreen,
  '(tabs)/timetable': TimetableScreen,
  'slot/[id]': EditSlotScreen,
};

let mockDb: Database;

jest.mock('expo-sqlite', () => ({
  SQLiteProvider: ({ children }: PropsWithChildren) => children,
  useSQLiteContext: () => mockDb,
}));

jest.mock('expo-crypto', () => ({ randomUUID: () => jest.requireActual('crypto').randomUUID() }));

/** A Physics class on Thursday 24 December 2026, 2 PM to 4 PM, added that morning. */
beforeEach(async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 24, 10) });
  mockDb = openTestDatabase();
  await prepareDatabase(mockDb);
  await createSubjectRepository(mockDb).create({ name: 'Physics', color: '#3B82F6' });
  const [{ id }] = await createSubjectRepository(mockDb).list();
  await createSlotRepository(mockDb).create({
    type: 'tuition',
    subjectId: id,
    title: '',
    dayOfWeek: 4,
    startTime: '14:00',
    endTime: '16:00',
    location: '',
  });
});

const tasks = () => createTaskRepository(mockDb).list();
const missed = () => createMissedClassRepository(mockDb).listSince('2026-12-01');

it('replaces a class the student is missing with a catch-up task, and undoes it', async () => {
  jest.setSystemTime(new Date(2026, 11, 24, 14, 30));
  await renderRouter(routes, { initialUrl: '/' });
  await fireEvent.press(await screen.findByText('I’m missing this class'));
  await screen.findByText(/^Catch up: Physics tuition/);
  expect((await tasks())[0].dueDate).toBe(new Date(2026, 11, 31, 14).toISOString());

  await fireEvent.press(screen.getByText('Undo'));
  await screen.findByText('I’m missing this class');
  expect(await tasks()).toEqual([]);
});

it('marks a past class missed from the timetable, and takes it back', async () => {
  jest.setSystemTime(new Date(2026, 11, 28, 10));
  const [{ id }] = await createSlotRepository(mockDb).list();
  await renderRouter(routes, { initialUrl: `/slot/${id}` });
  await fireEvent.press(await screen.findByText('I missed it'));
  await screen.findByText(/^You missed /);
  expect(await missed()).toMatchObject([{ slotId: id, day: '2026-12-24' }]);

  await fireEvent.press(screen.getByText('I was there'));
  await screen.findByText('I missed it');
  expect([await missed(), await tasks()]).toEqual([[], []]);
});

it('keeps a finished catch-up task, and restores the record with a deleted class', async () => {
  jest.setSystemTime(new Date(2026, 11, 28, 10));
  const [{ id }] = await createSlotRepository(mockDb).list();
  await renderRouter(routes, { initialUrl: '/timetable' });
  await fireEvent.press(await screen.findByRole('radio', { name: 'Thu' }));
  await fireEvent.press(await screen.findByText('Physics tuition'));
  await fireEvent.press(await screen.findByText('I missed it'));
  await screen.findByText(/^You missed /);
  await createTaskRepository(mockDb).setCompleted((await tasks())[0].id, true);

  await fireEvent.press(screen.getByText('Delete'));
  await waitFor(() => expect(screen.queryByText(/^You missed /)).toBeNull());
  expect(await missed()).toEqual([]);
  await fireEvent.press(await screen.findByText('Undo'));
  await screen.findByText('Physics tuition');
  expect(await missed()).toMatchObject([{ slotId: id }]);
  expect(await tasks()).toHaveLength(1);
});
