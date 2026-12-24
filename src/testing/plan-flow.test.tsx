import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';

import ExamsScreen from '@/app/(tabs)/exams';
import TodayScreen from '@/app/(tabs)/index';
import TimetableScreen from '@/app/(tabs)/timetable';
import RootLayout from '@/app/_layout';
import EditExamScreen from '@/app/exam/[id]/edit';
import ExamScreen from '@/app/exam/[id]/index';
import NewExamScreen from '@/app/exam/new';
import EditSlotScreen from '@/app/slot/[id]';
import NewSlotScreen from '@/app/slot/new';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { createExamRepository } from '@/repositories/exam.repository';
import { createSlotRepository } from '@/repositories/slot.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { createUnitRepository } from '@/repositories/unit.repository';

import { openTestDatabase } from './test-database';

const routes = {
  _layout: RootLayout,
  '(tabs)/index': TodayScreen,
  '(tabs)/exams': ExamsScreen,
  '(tabs)/timetable': TimetableScreen,
  'exam/new': NewExamScreen,
  'exam/[id]/index': ExamScreen,
  'exam/[id]/edit': EditExamScreen,
  'slot/new': NewSlotScreen,
  'slot/[id]': EditSlotScreen,
};

let mockDb: Database;
let subjectId: string;

jest.mock('expo-sqlite', () => ({
  SQLiteProvider: ({ children }: PropsWithChildren) => children,
  useSQLiteContext: () => mockDb,
}));

jest.mock('expo-crypto', () => ({ randomUUID: () => jest.requireActual('crypto').randomUUID() }));

/** Thursday 24 December 2026, 10 AM, with Physics and two units. */
beforeEach(async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 24, 10, 0) });
  mockDb = openTestDatabase();
  await prepareDatabase(mockDb);
  await createSubjectRepository(mockDb).create({ name: 'Physics', color: '#3B82F6' });
  [{ id: subjectId }] = await createSubjectRepository(mockDb).list();
  await createUnitRepository(mockDb).addMany(subjectId, ['Mechanics', 'Waves']);
});

const slot = {
  type: 'tuition',
  title: '',
  dayOfWeek: 4,
  startTime: '14:00',
  endTime: '16:00',
  location: 'Hall B',
} as const;

it('adds an exam covering chosen units and tracks revision', async () => {
  await renderRouter(routes, { initialUrl: '/exams' });
  await screen.findByText('No exams yet');
  await fireEvent.press(screen.getByText('Add exam'));
  await fireEvent.changeText(await screen.findByLabelText('Exam title'), 'Second term test');
  expect(await screen.findByRole('checkbox', { name: 'Waves' })).toBeChecked();
  await fireEvent.press(screen.getAllByText('Add exam').at(-1)!);

  await fireEvent.press(await screen.findByText('Second term test'));
  await fireEvent.press(await screen.findByRole('checkbox', { name: 'Mechanics, Okay' }));
  await screen.findByText('1 of 2 units revised');

  await fireEvent.press(screen.getByText('Edit exam'));
  await fireEvent.press(await screen.findByRole('checkbox', { name: 'Waves' }));
  await fireEvent.press(screen.getByText('Save changes'));
  await screen.findByText('All units revised');
});

it('suggests exam units on Today and moves on when one is revised', async () => {
  const units = await createUnitRepository(mockDb).listAll();
  await createUnitRepository(mockDb).setConfidence(units[1].id, 'weak');
  await createExamRepository(mockDb).create({
    subjectId,
    title: 'Term test',
    type: 'term_test',
    examDate: new Date(2027, 0, 1, 8).toISOString(),
    location: '',
    unitIds: units.map((unit) => unit.id),
  });
  await createSlotRepository(mockDb).create({ ...slot, subjectId });

  await renderRouter(routes, { initialUrl: '/' });
  await screen.findByText('Revise Waves');
  screen.getByText(/^Term test in 8 days, and you’re free until 2:00/);
  screen.getByText(/^Physics tuition at 2:00.* · Physics Term test in 8 days$/);

  await fireEvent.press(screen.getByText('Revised'));
  await screen.findByText('Revise Mechanics');
  await fireEvent.press(screen.getByText('Not now'));
  await screen.findByText('Nothing right now');
});

it('shows the class in progress on Today, without task buttons', async () => {
  jest.setSystemTime(new Date(2026, 11, 24, 14, 30));
  await createSlotRepository(mockDb).create({ ...slot, subjectId });
  await renderRouter(routes, { initialUrl: '/' });
  await screen.findByText('Physics tuition');
  screen.getByText('Hall B');
  screen.getByText(/^Now, until 4:00/);
  expect(screen.queryByText('Done')).toBeNull();
});

it('adds a class for the chosen day, warns about overlaps, and undoes a delete', async () => {
  await createSlotRepository(mockDb).create({
    ...slot,
    subjectId,
    startTime: '17:00',
    endTime: '19:00',
  });
  await renderRouter(routes, { initialUrl: '/timetable' });
  await screen.findByText('Physics tuition');

  await fireEvent.press(screen.getByRole('radio', { name: 'Fri' }));
  await screen.findByText('Nothing on this day');
  await fireEvent.press(screen.getByText('Add class or study time'));
  await fireEvent.press(await screen.findByRole('radio', { name: 'School' }));
  expect(screen.queryByText(/^Overlaps with/)).toBeNull();
  await fireEvent.press(screen.getAllByRole('radio', { name: 'Thu' }).at(-1)!);
  await screen.findByText('Overlaps with Physics tuition. You can still save it.');
  await fireEvent.press(screen.getAllByRole('radio', { name: 'Fri' }).at(-1)!);
  await fireEvent.press(screen.getByText('Add to timetable'));

  await fireEvent.press(await screen.findByText('School'));
  await fireEvent.press(await screen.findByText('Delete'));
  await screen.findByText('Nothing on this day');
  await fireEvent.press(await screen.findByText('Undo'));
  await screen.findByText('School');
});
