import { makeSlot } from '@/testing/fixtures';

import { lastClassDay, planCatchUp, withoutMissedToday } from './attendance';

/** Monday 28 December 2026, 10 AM. The example class is on Thursday, 2 PM to 4 PM. */
const now = new Date(2026, 11, 28, 10);
const slot = makeSlot();

describe('lastClassDay', () => {
  it('finds the latest class that has started', () => {
    expect(lastClassDay(slot, now)).toBe('2026-12-24');
    expect(lastClassDay(slot, new Date(2026, 11, 31, 13, 59))).toBe('2026-12-24');
    expect(lastClassDay(slot, new Date(2026, 11, 31, 14))).toBe('2026-12-31');
  });

  it('ignores classes from before the slot was added, and self-study', () => {
    const added = makeSlot({ createdAt: new Date(2026, 11, 26).toISOString() });
    expect(lastClassDay(added, now)).toBeNull();
    expect(lastClassDay(makeSlot({ type: 'self_study' }), now)).toBeNull();
  });
});

describe('planCatchUp', () => {
  it('is due when the next class in that subject starts', () => {
    const other = makeSlot({ id: 'other', dayOfWeek: 2, startTime: '08:00', endTime: '09:00' });
    const chemistry = makeSlot({ id: 'chem', subjectId: 'chemistry', dayOfWeek: 1 });
    const study = makeSlot({ id: 'study', type: 'self_study', dayOfWeek: 1, startTime: '18:00' });
    expect(planCatchUp(slot, '2026-12-24', [slot, other, chemistry, study], now)).toMatchObject({
      title: expect.stringMatching(/^Catch up: Physics tuition, .*24/),
      dueDate: new Date(2026, 11, 29, 8).toISOString(),
    });
  });

  it('skips the missed class itself if it has not started yet', () => {
    const before = new Date(2026, 11, 31, 13, 50);
    expect(planCatchUp(slot, '2026-12-31', [slot], before)?.dueDate).toBe(
      new Date(2027, 0, 7, 14).toISOString()
    );
  });

  it('needs a subject', () => {
    const school = makeSlot({ type: 'school', subjectId: null });
    expect(planCatchUp(school, '2026-12-24', [school], now)).toBeNull();
  });
});

it('frees the time of a class missed today only', () => {
  const missed = [{ id: 'm', slotId: 'slot', day: '2026-12-24', taskId: null }];
  expect(withoutMissedToday([slot], missed, new Date(2026, 11, 24, 14))).toEqual([]);
  expect(withoutMissedToday([slot], missed, new Date(2026, 11, 31, 14))).toEqual([slot]);
});
