import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';

import TodayScreen from '@/app/(tabs)/index';
import SettingsScreen from '@/app/(tabs)/settings';
import RootLayout from '@/app/_layout';
import FocusScreen from '@/app/focus';
import EditTaskScreen from '@/app/task/[id]';
import NewTaskScreen from '@/app/task/new';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { createSlotRepository } from '@/repositories/slot.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { createTaskRepository } from '@/repositories/task.repository';
import { syncReminders } from '@/use-cases/sync-reminders';

import { makeTap, phone, resetPhone } from './fake-notifications';
import { openTestDatabase } from './test-database';

const routes = {
  _layout: RootLayout,
  '(tabs)/index': TodayScreen,
  '(tabs)/settings': SettingsScreen,
  focus: FocusScreen,
  'task/new': NewTaskScreen,
  'task/[id]': EditTaskScreen,
};

let mockDb: Database;
let subjectId: string;

jest.mock('expo-sqlite', () => ({
  SQLiteProvider: ({ children }: PropsWithChildren) => children,
  useSQLiteContext: () => mockDb,
}));

jest.mock('expo-crypto', () => ({ randomUUID: () => jest.requireActual('crypto').randomUUID() }));

beforeEach(async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 28, 10, 0) });
  resetPhone();
  mockDb = openTestDatabase();
  await prepareDatabase(mockDb);
  await createSubjectRepository(mockDb).create({ name: 'Physics', color: '#3B82F6' });
  [{ id: subjectId }] = await createSubjectRepository(mockDb).list();
});

const addTask = async (title = 'Tute') => {
  const tasks = createTaskRepository(mockDb);
  await tasks.create({
    subjectId,
    title,
    notes: '',
    dueDate: new Date(2026, 11, 30, 17).toISOString(),
    priority: 'medium',
    estimateMinutes: 30,
  });
  return (await tasks.list()).find((task) => task.title === title)!.id;
};
const titles = () => [...phone.scheduled.values()].map(({ content }) => content.title);
const sync = (mayAsk = false) => syncReminders(mockDb, new Date(), mayAsk);

it('asks for permission after the first save, not when the app opens', async () => {
  await addTask('Old task');
  await renderRouter(routes, { initialUrl: '/' });
  await fireEvent.press(await screen.findByText('Add task'));
  await screen.findByLabelText('Task title');
  expect(phone.timesAsked).toBe(0);

  await fireEvent.changeText(screen.getByLabelText('Task title'), 'New task');
  await fireEvent.press(screen.getAllByText('Add task').at(-1)!);
  await waitFor(() => expect(titles()).toEqual(expect.arrayContaining(['Old task', 'New task'])));
  expect(phone.timesAsked).toBe(1);
});

it('leaves no reminder behind after completing, editing, undoing or deleting', async () => {
  phone.granted = true;
  const id = await addTask();
  await renderRouter(routes, { initialUrl: '/' });
  await waitFor(() => expect(titles()).toEqual(['Tute', 'Tute']));

  await fireEvent.press(await screen.findByText('Done'));
  await waitFor(() => expect(titles()).toEqual([]));
  await fireEvent.press(await screen.findByText('Undo'));
  await waitFor(() => expect(titles()).toEqual(['Tute', 'Tute']));

  await fireEvent.press(await screen.findByText('Tute'));
  await fireEvent.changeText(await screen.findByLabelText('Task title'), 'Renamed');
  await fireEvent.press(screen.getByText('Save changes'));
  await waitFor(() => expect(titles()).toEqual(['Renamed', 'Renamed']));

  await fireEvent.press(await screen.findByText('Renamed'));
  await fireEvent.press(await screen.findByText('Delete task'));
  await waitFor(() => expect(titles()).toEqual([]));
  expect(await createTaskRepository(mockDb).findById(id)).toBeNull();
});

it('removes the reminders of everything deleted with a subject', async () => {
  phone.granted = true;
  await addTask();
  await sync();
  expect(phone.scheduled.size).toBe(2);
  await createSubjectRepository(mockDb).remove(subjectId);
  await sync();
  expect(phone.scheduled.size).toBe(0);
});

it('schedules nothing without permission and does not ask again after a no', async () => {
  phone.answer = false;
  await addTask();
  await sync(true);
  await sync(true);
  expect(phone.timesAsked).toBe(1);
  expect(phone.scheduled.size).toBe(0);
});

it('turns on class reminders from Settings, on the right weekday', async () => {
  // Saturday is 6 in the app and 7 for the phone.
  await createSlotRepository(mockDb).create({
    type: 'school',
    subjectId: null,
    title: '',
    dayOfWeek: 6,
    startTime: '08:00',
    endTime: '10:00',
    location: '',
  });
  await renderRouter(routes, { initialUrl: '/settings' });
  await screen.findByText('Allow notifications');
  await fireEvent(screen.getByRole('switch', { name: 'Classes' }), 'valueChange', true);
  await waitFor(() => expect(titles()).toEqual(['School']));
  expect([...phone.scheduled.values()][0].trigger).toMatchObject({
    type: 'weekly',
    weekday: 7,
    hour: 7,
    minute: 45,
  });

  await fireEvent(screen.getByRole('switch', { name: 'Classes' }), 'valueChange', false);
  await waitFor(() => expect(titles()).toEqual([]));
});

it('replaces the end of a focus session when it is stopped', async () => {
  phone.granted = true;
  await addTask();
  await renderRouter(routes, { initialUrl: '/' });
  await fireEvent.press(await screen.findByText('Start'));
  await fireEvent.press(await screen.findByText('Start 45 minutes'));
  await waitFor(() => expect(titles()).toContain('Time’s up'));
  await fireEvent.press(await screen.findByText('Stop'));
  await fireEvent.press(await screen.findByText('Not yet'));
  await waitFor(() => expect(titles()).toEqual(['Tute', 'Tute']));
});

it('opens the right screen when a reminder is tapped, even if it opened the app', async () => {
  const first = await addTask('First');
  const second = await addTask('Second');
  phone.lastResponse = makeTap(`/task/${first}`);
  await renderRouter(routes, { initialUrl: '/' });
  await waitFor(() => expect(screen.getByLabelText('Task title')).toHaveDisplayValue('First'));
  await act(async () => phone.tap(`/task/${second}`));
  await waitFor(() =>
    expect(screen.getAllByLabelText('Task title').at(-1)!).toHaveDisplayValue('Second')
  );
});
