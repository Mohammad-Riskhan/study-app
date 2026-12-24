import type { Task } from '@/types';

/** A pending, medium-priority task. Override only what a test is about. */
export function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task',
    subjectId: 'subject',
    title: 'Task',
    notes: '',
    dueDate: '2026-12-31T12:00:00.000Z',
    priority: 'medium',
    estimateMinutes: 30,
    completedAt: null,
    snoozedUntil: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}
