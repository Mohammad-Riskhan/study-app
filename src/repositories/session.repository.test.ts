import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { openTestDatabase } from '@/testing/test-database';

import { createSessionRepository } from './session.repository';
import { createSubjectRepository } from './subject.repository';
import { createTaskRepository } from './task.repository';

let db: Database;
let subjectId: string;
let taskId: string;

jest.mock('expo-crypto', () => ({ randomUUID: () => jest.requireActual('crypto').randomUUID() }));

beforeEach(async () => {
  db = openTestDatabase();
  await prepareDatabase(db);
  await createSubjectRepository(db).create({ name: 'Physics', color: '#3B82F6' });
  [{ id: subjectId }] = await createSubjectRepository(db).list();
  await createTaskRepository(db).create({
    subjectId,
    title: 'Tute',
    notes: '',
    dueDate: '2026-12-30T12:00:00.000Z',
    priority: 'low',
    estimateMinutes: 30,
  });
  [{ id: taskId }] = await createTaskRepository(db).list();
});

const start = () =>
  createSessionRepository(db).start({ subjectId, taskId, unitId: null, examId: null }, 25);

it('allows one running session at a time', async () => {
  await start();
  await expect(start()).rejects.toThrow('UNIQUE');
  const sessions = createSessionRepository(db);
  const running = await sessions.findRunning();
  await sessions.end(running!.id, new Date().toISOString());
  expect(await sessions.findRunning()).toBeNull();
  await start();
});

it('keeps the session when its task is deleted, but not when its subject is', async () => {
  await start();
  const sessions = createSessionRepository(db);
  expect(await sessions.findRunning()).toMatchObject({ title: 'Tute', taskId });
  await createTaskRepository(db).remove(taskId);
  expect(await sessions.findRunning()).toMatchObject({ title: 'Physics', taskId: null });
  await createSubjectRepository(db).remove(subjectId);
  expect(await sessions.findRunning()).toBeNull();
});
