import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';

import TodayScreen from '@/app/(tabs)/index';
import TasksScreen from '@/app/(tabs)/tasks';
import RootLayout from '@/app/_layout';
import NewSubjectScreen from '@/app/subjects/new';
import EditTaskScreen from '@/app/task/[id]';
import NewTaskScreen from '@/app/task/new';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { createTaskRepository } from '@/repositories/task.repository';

import { openTestDatabase } from './test-database';

const routes = {
  _layout: RootLayout,
  '(tabs)/index': TodayScreen,
  '(tabs)/tasks': TasksScreen,
  'task/new': NewTaskScreen,
  'task/[id]': EditTaskScreen,
  'subjects/new': NewSubjectScreen,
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

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

async function seed(...tasks: { title: string; dueDate: string }[]) {
  const subjects = createSubjectRepository(mockDb);
  await subjects.create({ name: 'Physics', color: '#3B82F6' });
  const [{ id }] = await subjects.list();
  const repository = createTaskRepository(mockDb);
  for (const task of tasks) {
    await repository.create({
      ...task,
      subjectId: id,
      notes: '',
      priority: 'medium',
      estimateMinutes: 30,
    });
  }
}

const titles = async () => (await createTaskRepository(mockDb).list()).map((task) => task.title);

it('adds a first task, creating its subject on the way, and shows it on Today', async () => {
  await renderRouter(routes, { initialUrl: '/' });
  await screen.findByText('All clear!');
  await fireEvent.press(screen.getByText('Add task'));

  await fireEvent.changeText(await screen.findByLabelText('Task title'), 'Mechanics tute');
  await fireEvent.press(screen.getAllByText('Add task').at(-1)!);
  await screen.findByText('Choose a subject.');

  await fireEvent.press(screen.getByText('New subject'));
  await fireEvent.changeText(await screen.findByLabelText('Subject name'), 'Physics');
  await fireEvent.press(screen.getByText('Add subject'));

  // The form keeps what was typed and picks the only subject.
  await screen.findByRole('radio', { name: 'Physics', checked: true });
  await fireEvent.press(screen.getAllByText('Add task').at(-1)!);

  await screen.findByText('What should I do now?');
  await screen.findByText('Mechanics tute');
  await screen.findByText('Due tomorrow');
});

it('moves to the next task when one is done, and undo brings it back', async () => {
  await seed({ title: 'First', dueDate: inDays(-1) }, { title: 'Second', dueDate: inDays(5) });
  await renderRouter(routes, { initialUrl: '/' });
  await screen.findByText('First');

  await fireEvent.press(screen.getByText('Done'));
  await screen.findByText('Second');

  await fireEvent.press(await screen.findByText('Undo'));
  await screen.findByText('First');
  expect(screen.queryByText('Undo')).toBeNull();
});

it('shows the next task after "Not now", then says when all are set aside', async () => {
  await seed({ title: 'First', dueDate: inDays(-1) }, { title: 'Second', dueDate: inDays(5) });
  await renderRouter(routes, { initialUrl: '/' });
  await screen.findByText('First');

  await fireEvent.press(screen.getByText('Not now'));
  await screen.findByText('Second');
  await fireEvent.press(screen.getByText('Not now'));
  await screen.findByText('Nothing right now');
});

it('deletes a task and restores it with undo', async () => {
  await seed({ title: 'First', dueDate: inDays(2) });
  await renderRouter(routes, { initialUrl: '/tasks' });
  await fireEvent.press(await screen.findByText('First'));
  await fireEvent.press(await screen.findByText('Delete task'));

  await screen.findByText('No tasks yet');
  expect(await titles()).toEqual([]);
  await fireEvent.press(await screen.findByText('Undo'));
  await screen.findByText('First');
  expect(await titles()).toEqual(['First']);
});

it('moves completed tasks out of the pending filter', async () => {
  await seed({ title: 'First', dueDate: inDays(2) });
  await renderRouter(routes, { initialUrl: '/tasks' });
  await fireEvent.press(await screen.findByRole('checkbox', { name: 'First' }));
  await screen.findByText('Nothing here');

  await fireEvent.press(screen.getByRole('radio', { name: 'Completed' }));
  expect(await screen.findByRole('checkbox', { name: 'First' })).toBeChecked();
});
