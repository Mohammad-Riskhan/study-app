import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';

import TodayScreen from '@/app/(tabs)/index';
import RootLayout from '@/app/_layout';
import ReviewScreen from '@/app/review';
import EditTaskScreen from '@/app/task/[id]';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { createPaperRepository } from '@/repositories/paper.repository';
import { createSessionRepository } from '@/repositories/session.repository';
import { createSlotRepository } from '@/repositories/slot.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { missClass } from '@/use-cases/miss-class';

import { makePaper } from './fixtures';
import { openTestDatabase } from './test-database';

const routes = {
  _layout: RootLayout,
  '(tabs)/index': TodayScreen,
  review: ReviewScreen,
  'task/[id]': EditTaskScreen,
};

let mockDb: Database;

jest.mock('expo-sqlite', () => ({
  SQLiteProvider: ({ children }: PropsWithChildren) => children,
  useSQLiteContext: () => mockDb,
}));

jest.mock('expo-crypto', () => ({ randomUUID: () => jest.requireActual('crypto').randomUUID() }));

/** Sunday 27 December 2026, 6 PM. */
beforeEach(async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 27, 18) });
  mockDb = openTestDatabase();
  await prepareDatabase(mockDb);
  await createSubjectRepository(mockDb).create({ name: 'Physics', color: '#3B82F6' });
});

it('opens from Today on a Sunday and sums up saved study, papers and missed classes', async () => {
  const [{ id: subjectId }] = await createSubjectRepository(mockDb).list();
  await createPaperRepository(mockDb).restore(
    makePaper({ subjectId, doneAt: new Date(2026, 11, 26, 12).toISOString() })
  );

  const start = new Date(2026, 11, 22, 16);
  const stamp = { newId: () => 'session', now: () => start.toISOString() };
  const sessions = createSessionRepository(mockDb, stamp);
  await sessions.start({ subjectId, taskId: null, unitId: null, examId: null }, 60);
  await sessions.end('session', new Date(2026, 11, 22, 17).toISOString());

  await createSlotRepository(mockDb).create({
    type: 'tuition',
    subjectId,
    title: '',
    dayOfWeek: 4,
    startTime: '14:00',
    endTime: '16:00',
    location: '',
  });
  const [slot] = await createSlotRepository(mockDb).list();
  await missClass(mockDb, slot, '2026-12-24', new Date());

  await renderRouter(routes, { initialUrl: '/' });
  await fireEvent.press(await screen.findByText('Your week in review'));
  await screen.findByText('Classes to catch up on');
  expect(screen.getAllByText('1 h')).toHaveLength(2);
  screen.getByText(/^Start with "Catch up: Physics tuition/);

  await fireEvent.press(screen.getAllByText(/^Catch up: Physics tuition/).at(-1)!);
  await screen.findByLabelText('Task title');
});

it('is not offered on Today on other days', async () => {
  jest.setSystemTime(new Date(2026, 11, 28, 10));
  await renderRouter(routes, { initialUrl: '/' });
  await screen.findByText('All clear!');
  expect(screen.queryByText('Your week in review')).toBeNull();
});
