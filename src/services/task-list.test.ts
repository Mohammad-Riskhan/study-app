import { makeTask } from '@/testing/make-task';

import { filterTasks, groupTasks } from './task-list';

const now = new Date(2026, 11, 24, 10, 0);
const at = (days: number, hour = 18) => new Date(2026, 11, 24 + days, hour).toISOString();

const tasks = [
  makeTask({ id: 'overdue', dueDate: at(0, 9) }),
  makeTask({ id: 'today', dueDate: at(0) }),
  makeTask({ id: 'week', dueDate: at(7), subjectId: 'physics' }),
  makeTask({ id: 'later', dueDate: at(8) }),
  makeTask({ id: 'done first', completedAt: at(-2) }),
  makeTask({ id: 'done last', completedAt: at(-1), subjectId: 'physics' }),
];
const ids = (list: { id: string }[]) => list.map((task) => task.id);

it('groups pending tasks by due date and puts recent completions first', () => {
  expect(groupTasks(tasks, now).map(({ title, data }) => [title, ids(data)])).toEqual([
    ['Overdue', ['overdue']],
    ['Today', ['today']],
    ['Next 7 days', ['week']],
    ['Later', ['later']],
    ['Completed', ['done last', 'done first']],
  ]);
});

it('leaves out empty groups', () => {
  expect(groupTasks([], now)).toEqual([]);
});

it('filters by status and subject together', () => {
  expect(ids(filterTasks(tasks, { status: 'all', subjectId: 'physics' }))).toEqual([
    'week',
    'done last',
  ]);
  expect(ids(filterTasks(tasks, { status: 'completed', subjectId: 'physics' }))).toEqual([
    'done last',
  ]);
  expect(filterTasks(tasks, { status: 'pending', subjectId: null })).toHaveLength(4);
});
