import { isOverdue, msUntilTomorrow } from './date';

describe('isOverdue', () => {
  const now = new Date('2026-12-24T10:00:00.000Z');
  const past = '2026-12-24T09:59:00.000Z';

  it('is true only for pending tasks past their due date', () => {
    expect(isOverdue({ dueDate: past, status: 'pending' }, now)).toBe(true);
    expect(isOverdue({ dueDate: past, status: 'completed' }, now)).toBe(false);
    expect(isOverdue({ dueDate: '2026-12-24T10:01:00.000Z', status: 'pending' }, now)).toBe(false);
  });
});

describe('msUntilTomorrow', () => {
  it('counts to the next local midnight', () => {
    expect(msUntilTomorrow(new Date(2026, 11, 31, 23, 59, 30))).toBe(30_000);
    expect(msUntilTomorrow(new Date(2026, 11, 24, 0, 0, 0))).toBe(24 * 60 * 60 * 1000);
  });
});
