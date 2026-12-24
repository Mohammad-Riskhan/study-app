import { makeTask } from '@/testing/make-task';

import { getNextAction, scoreTask } from './next-action';

const now = new Date(2026, 11, 24, 10, 0);
const at = (days: number, hour = 18) => new Date(2026, 11, 24 + days, hour).toISOString();

describe('scoreTask', () => {
  it.each([
    ['overdue', at(-1), 110],
    ['earlier today', at(0, 9), 110],
    ['today', at(0), 90],
    ['tomorrow', at(1), 70],
    ['in 3 days', at(3), 50],
    ['in 7 days', at(7), 30],
    ['in 8 days', at(8), 15],
  ])('scores a medium task due %s', (_, dueDate, points) => {
    expect(scoreTask(makeTask({ dueDate }), now)).toBe(points);
  });

  it('counts days by the calendar, not by 24 hours', () => {
    const lateEvening = new Date(2026, 11, 24, 23, 50);
    expect(scoreTask(makeTask({ dueDate: at(1, 0) }), lateEvening)).toBe(70);
  });
});

describe('getNextAction', () => {
  const pick = (...tasks: ReturnType<typeof makeTask>[]) => getNextAction(now, tasks)?.task.id;

  it('picks the most urgent task', () => {
    expect(
      pick(
        makeTask({ id: 'later', dueDate: at(9), priority: 'high' }),
        makeTask({ id: 'tomorrow', dueDate: at(1) })
      )
    ).toBe('tomorrow');
  });

  it('breaks ties by due date, then by age', () => {
    const early = makeTask({ id: 'early', dueDate: at(0, 12) });
    const late = makeTask({ id: 'late', dueDate: at(0, 20) });
    expect(pick(late, early)).toBe('early');

    const newer = makeTask({ id: 'newer', createdAt: '2026-12-02T00:00:00.000Z' });
    const older = makeTask({ id: 'older', createdAt: '2026-12-01T00:00:00.000Z' });
    expect(pick(newer, older)).toBe('older');
  });

  it('skips completed tasks and tasks set aside until later', () => {
    expect(
      pick(
        makeTask({ id: 'done', dueDate: at(-1), completedAt: at(-1) }),
        makeTask({ id: 'not now', dueDate: at(-1), snoozedUntil: at(0, 12) }),
        makeTask({ id: 'left', dueDate: at(5) })
      )
    ).toBe('left');
    expect(pick(makeTask({ id: 'back', snoozedUntil: at(0, 9) }))).toBe('back');
    expect(getNextAction(now, [])).toBeNull();
  });

  it.each([
    [makeTask({ dueDate: at(1) }), 'Due tomorrow'],
    [makeTask({ dueDate: at(4), priority: 'high' }), 'High priority, due in 4 days'],
    [makeTask({ dueDate: at(-1) }), 'Was due yesterday'],
    [makeTask({ dueDate: at(-3) }), 'Was due 3 days ago'],
  ])('explains the choice', (task, reason) => {
    expect(getNextAction(now, [task])?.reason).toBe(reason);
  });
});
