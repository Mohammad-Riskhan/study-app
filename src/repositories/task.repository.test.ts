import { prepareDatabase } from '@/db/client';
import { openTestDatabase } from '@/testing/test-database';

import { createSubjectRepository } from './subject.repository';
import { createTaskRepository } from './task.repository';

async function setUp() {
  const db = openTestDatabase();
  await prepareDatabase(db);
  let nextId = 0;
  const stamp = { newId: () => `id-${++nextId}`, now: () => '2026-12-24T00:00:00.000Z' };
  const subjects = createSubjectRepository(db, stamp);
  await subjects.create({ name: 'Physics', color: '#3B82F6' });
  return { subjects, tasks: createTaskRepository(db, stamp) };
}

const tute = {
  subjectId: 'id-1',
  title: 'Mechanics tute',
  notes: '',
  dueDate: '2026-12-25T18:00:00.000Z',
  priority: 'medium',
  estimateMinutes: 45,
} as const;

it('lists tasks by due date with their subject', async () => {
  const { tasks } = await setUp();
  await tasks.create(tute);
  await tasks.create({ ...tute, title: 'Earlier', dueDate: '2026-12-24T18:00:00.000Z' });

  expect(await tasks.list()).toMatchObject([
    { title: 'Earlier' },
    { ...tute, subjectName: 'Physics', subjectColor: '#3B82F6', completedAt: null },
  ]);
});

it('completes a task and undoes it', async () => {
  const { tasks } = await setUp();
  await tasks.create(tute);
  await tasks.setCompleted('id-2', true);
  expect(await tasks.findById('id-2')).toMatchObject({ completedAt: '2026-12-24T00:00:00.000Z' });
  await tasks.setCompleted('id-2', false);
  expect(await tasks.findById('id-2')).toMatchObject({ completedAt: null });
});

it('shows a snoozed task again once it is edited', async () => {
  const { tasks } = await setUp();
  await tasks.create(tute);
  await tasks.snooze('id-2', '2026-12-24T02:00:00.000Z');
  expect(await tasks.findById('id-2')).toMatchObject({ snoozedUntil: '2026-12-24T02:00:00.000Z' });
  await tasks.update('id-2', { ...tute, title: 'Waves tute' });
  expect(await tasks.findById('id-2')).toMatchObject({ title: 'Waves tute', snoozedUntil: null });
});

it('restores a deleted task exactly', async () => {
  const { tasks } = await setUp();
  await tasks.create(tute);
  const before = (await tasks.findById('id-2'))!;
  await tasks.remove('id-2');
  expect(await tasks.findById('id-2')).toBeNull();
  await tasks.restore(before);
  expect(await tasks.findById('id-2')).toEqual(before);
});

it('deletes tasks with their subject', async () => {
  const { subjects, tasks } = await setUp();
  await tasks.create(tute);
  expect(await tasks.countBySubject('id-1')).toBe(1);
  await subjects.remove('id-1');
  expect(await tasks.list()).toEqual([]);
});
