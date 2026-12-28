import { act, fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';
import { Alert } from 'react-native';

import TodayScreen from '@/app/(tabs)/index';
import RootLayout from '@/app/_layout';
import { SAMPLE_SUBJECTS } from '@/constants/sample-data';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { createExamRepository } from '@/repositories/exam.repository';
import { createPaperRepository } from '@/repositories/paper.repository';
import { createSessionRepository } from '@/repositories/session.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { createTaskRepository } from '@/repositories/task.repository';
import { createUnitRepository } from '@/repositories/unit.repository';
import { chartPapers } from '@/services/papers';
import { reviewWeek } from '@/services/weekly-review';
import { loadSampleData } from '@/use-cases/sample-data';

import { openTestDatabase } from './test-database';

const routes = { _layout: RootLayout, '(tabs)/index': TodayScreen };

let mockDb: Database;

jest.mock('expo-sqlite', () => ({
  SQLiteProvider: ({ children }: PropsWithChildren) => children,
  useSQLiteContext: () => mockDb,
}));

jest.mock('expo-crypto', () => ({ randomUUID: () => jest.requireActual('crypto').randomUUID() }));

/** Monday 28 December 2026, 5 PM. */
const now = new Date(2026, 11, 28, 17);

beforeEach(async () => {
  jest.useFakeTimers({ now });
  mockDb = openTestDatabase();
  await prepareDatabase(mockDb);
});

it('is offered in an empty app, labelled, and cleared after a warning', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await renderRouter(routes, { initialUrl: '/' });
  await fireEvent.press(await screen.findByText('Try it with sample data'));
  await screen.findByText('This is sample data from a made-up student.');
  await screen.findByText('What should I do now?');
  expect(screen.queryByText('Try it with sample data')).toBeNull();

  await fireEvent.press(screen.getByText('Clear it and start my own'));
  expect(await createSubjectRepository(mockDb).list()).toHaveLength(SAMPLE_SUBJECTS.length);
  await act(async () => alert.mock.lastCall?.[2]?.[1].onPress?.());
  await screen.findByText('Try it with sample data');
  expect(screen.queryByText(/made-up student/)).toBeNull();
  expect(await createSubjectRepository(mockDb).list()).toEqual([]);
});

it('is never mixed with real data', async () => {
  await createSubjectRepository(mockDb).create({ name: 'Biology', color: '#3B82F6' });
  await expect(loadSampleData(mockDb, now)).rejects.toThrow('empty app');
  expect(await createSubjectRepository(mockDb).list()).toHaveLength(1);
});

it('has something to show on every screen', async () => {
  await loadSampleData(mockDb, now);
  const [subjects, tasks, exams, units] = await Promise.all([
    createSubjectRepository(mockDb).list(),
    createTaskRepository(mockDb).list(),
    createExamRepository(mockDb).list(),
    createUnitRepository(mockDb).listAll(),
  ]);
  const physics = subjects.find(({ name }) => name === 'Physics')!;
  const papers = await createPaperRepository(mockDb).listBySubject(physics.id);
  const sessions = await createSessionRepository(mockDb).listSince('2026-12-01T00:00:00.000Z');

  expect(units.filter(({ confidence }) => confidence === 'weak')).toHaveLength(3);
  expect(exams.map(({ units: covered }) => covered.filter((unit) => unit.isRevised).length)).toEqual(
    [2, 1]
  );
  expect(chartPapers(papers).map(({ part }) => part)).toEqual(['mcq', 'written']);
  const review = reviewWeek(now, { subjects, tasks, exams, sessions, papers, catchUps: [] });
  expect(review).toMatchObject({ tasksDone: 1, studyMinutes: 25 });
});
