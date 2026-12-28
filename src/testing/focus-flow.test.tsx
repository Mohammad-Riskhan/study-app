import { act, fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';

import TodayScreen from '@/app/(tabs)/index';
import RootLayout from '@/app/_layout';
import FocusScreen from '@/app/focus';
import EditTaskScreen from '@/app/task/[id]';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { createExamRepository } from '@/repositories/exam.repository';
import { createSessionRepository } from '@/repositories/session.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { createTaskRepository } from '@/repositories/task.repository';
import { createUnitRepository } from '@/repositories/unit.repository';

import { openTestDatabase } from './test-database';

const routes = {
  _layout: RootLayout,
  '(tabs)/index': TodayScreen,
  focus: FocusScreen,
  'task/[id]': EditTaskScreen,
};

let mockDb: Database;
let subjectId: string;

jest.mock('expo-sqlite', () => ({
  SQLiteProvider: ({ children }: PropsWithChildren) => children,
  useSQLiteContext: () => mockDb,
}));

jest.mock('expo-crypto', () => ({ randomUUID: () => jest.requireActual('crypto').randomUUID() }));

const now = new Date(2026, 11, 28, 16, 0);

beforeEach(async () => {
  jest.useFakeTimers({ now });
  mockDb = openTestDatabase();
  await prepareDatabase(mockDb);
  await createSubjectRepository(mockDb).create({ name: 'Physics', color: '#3B82F6' });
  [{ id: subjectId }] = await createSubjectRepository(mockDb).list();
});

const savedSessions = () =>
  mockDb.getAllAsync<{ started_at: string; ended_at: string | null }>(
    'SELECT * FROM study_sessions ORDER BY started_at'
  );
const minutesSaved = async () =>
  (await savedSessions()).map(({ started_at, ended_at }) =>
    ended_at ? (Date.parse(ended_at) - Date.parse(started_at)) / 60_000 : null
  );
const addTask = () =>
  createTaskRepository(mockDb).create({
    subjectId,
    title: 'Mechanics tute',
    notes: '',
    dueDate: new Date(2026, 11, 29, 20).toISOString(),
    priority: 'medium',
    estimateMinutes: 30,
  });
/** Leaves the app closed for a while: the clock moves but no timer runs. */
const passMinutes = (minutes: number) =>
  act(async () => {
    jest.setSystemTime(Date.now() + minutes * 60_000);
    jest.advanceTimersByTime(1000);
  });

it('starts from the Now card, then completes the task when time is up', async () => {
  await addTask();
  await renderRouter(routes, { initialUrl: '/' });
  await fireEvent.press(await screen.findByText('Start'));
  await fireEvent.press(await screen.findByText('Start 45 minutes'));
  await screen.findByText('45:00');

  await passMinutes(120);
  await fireEvent.press(await screen.findByText('Yes'));
  await screen.findByText('All clear!');
  await screen.findByText('Finished "Mechanics tute"');
  expect(await minutesSaved()).toEqual([45]);

  await fireEvent.press(screen.getByText('Undo'));
  await screen.findByText('What should I do now?');
});

it('shows a running session on Today, and Add 15 minutes starts another', async () => {
  await addTask();
  const [{ id: taskId }] = await createTaskRepository(mockDb).list();
  await createSessionRepository(mockDb).start(
    { subjectId, taskId, unitId: null, examId: null },
    25
  );
  await renderRouter(routes, { initialUrl: '/' });
  await fireEvent.press(await screen.findByText('Focus session, 25 min left'));
  await screen.findByText('Stop');

  await passMinutes(25);
  await fireEvent.press(await screen.findByText('Add 15 minutes'));
  await screen.findByText(/^1[45]:/);
  expect(await minutesSaved()).toEqual([25, null]);
});

it('can be stopped early, and does not keep an accidental start', async () => {
  await addTask();
  const [{ id }] = await createTaskRepository(mockDb).list();
  await renderRouter(routes, { initialUrl: `/task/${id}` });
  await fireEvent.press(await screen.findByText('Start focus session'));
  await fireEvent.press(await screen.findByRole('radio', { name: '25 min' }));
  await fireEvent.press(screen.getByText('Start 25 minutes'));
  await fireEvent.press(await screen.findByText('Stop'));
  await fireEvent.press(screen.getByText('Keep going'));
  await fireEvent.press(screen.getByText('Stop'));
  await fireEvent.press(screen.getByText('Not yet'));
  await screen.findByText('What should I do now?');
  expect(await savedSessions()).toEqual([]);
  expect((await createTaskRepository(mockDb).list())[0].completedAt).toBeNull();
});

it('marks an exam unit revised for that exam', async () => {
  await createUnitRepository(mockDb).addMany(subjectId, ['Waves']);
  const [unit] = await createUnitRepository(mockDb).listAll();
  await createExamRepository(mockDb).create({
    subjectId,
    title: 'Term test',
    type: 'term_test',
    examDate: new Date(2027, 0, 5, 8).toISOString(),
    location: '',
    unitIds: [unit.id],
  });
  await renderRouter(routes, { initialUrl: '/' });
  await fireEvent.press(await screen.findByText('Start'));
  await fireEvent.press(await screen.findByText('Start 45 minutes'));
  await passMinutes(45);
  await fireEvent.press(await screen.findByText('Yes'));
  await screen.findByText('All clear!');
  const [exam] = await createExamRepository(mockDb).list();
  expect(exam.units[0].isRevised).toBe(true);
});
