import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';

import RootLayout from '@/app/_layout';
import EditPaperScreen from '@/app/paper/[id]';
import NewPaperScreen from '@/app/paper/new';
import SubjectScreen from '@/app/subjects/[id]/index';
import PapersScreen from '@/app/subjects/[id]/papers';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { createPaperRepository } from '@/repositories/paper.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { createUnitRepository } from '@/repositories/unit.repository';

import { makePaper } from './fixtures';
import { openTestDatabase } from './test-database';

const routes = {
  _layout: RootLayout,
  'subjects/[id]/index': SubjectScreen,
  'subjects/[id]/papers': PapersScreen,
  'paper/new': NewPaperScreen,
  'paper/[id]': EditPaperScreen,
};

let mockDb: Database;
let subjectId: string;

jest.mock('expo-sqlite', () => ({
  SQLiteProvider: ({ children }: PropsWithChildren) => children,
  useSQLiteContext: () => mockDb,
}));

jest.mock('expo-crypto', () => ({ randomUUID: () => jest.requireActual('crypto').randomUUID() }));

beforeEach(async () => {
  mockDb = openTestDatabase();
  await prepareDatabase(mockDb);
  await createSubjectRepository(mockDb).create({ name: 'Physics', color: '#3B82F6' });
  [{ id: subjectId }] = await createSubjectRepository(mockDb).list();
  await createUnitRepository(mockDb).addMany(subjectId, ['Mechanics', 'Waves']);
});

const confidences = async () =>
  (await createUnitRepository(mockDb).listAll()).map(({ confidence }) => confidence);

it('logs a paper and marks the units that went badly as weak', async () => {
  await renderRouter(routes, { initialUrl: `/subjects/${subjectId}` });
  await fireEvent.press(await screen.findByText('Papers done'));
  await screen.findByText('No papers yet');
  await fireEvent.press(screen.getByText('Log a paper'));

  await fireEvent.changeText(await screen.findByLabelText('Your marks'), '60');
  await fireEvent.changeText(screen.getByLabelText('Total marks'), '50');
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Waves' }));
  await fireEvent.press(screen.getByText('Log paper'));
  await screen.findByText('Your marks cannot be more than the total.');
  await fireEvent.changeText(screen.getByLabelText('Your marks'), '31');
  await fireEvent.press(screen.getByText('Log paper'));

  await screen.findByText('62%');
  expect(await confidences()).toEqual(['okay', 'weak']);
});

it('charts marks over time, and undoes a delete', async () => {
  const papers = createPaperRepository(mockDb);
  await papers.restore(makePaper({ id: 'a', subjectId, marks: 20, doneAt: '2026-11-01T10:00:00Z' }));
  await papers.restore(makePaper({ id: 'b', subjectId, marks: 35, doneAt: '2026-12-01T10:00:00Z' }));
  await renderRouter(routes, { initialUrl: `/subjects/${subjectId}/papers` });
  await screen.findByLabelText('MCQ, percentage marks from oldest to newest: 40, 70');

  await fireEvent.press(screen.getAllByText('2024 Past paper, MCQ')[0]);
  await fireEvent.press(await screen.findByText('Delete paper'));
  await screen.findByText('40%');
  expect(screen.queryByLabelText(/^MCQ, percentage/)).toBeNull();
  await fireEvent.press(await screen.findByText('Undo'));
  await screen.findByLabelText('MCQ, percentage marks from oldest to newest: 40, 70');
});
