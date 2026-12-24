import { combineDateAndTime, daysBetween, defaultDueDate, formatDue, isOverdue } from './date';

const now = new Date(2026, 11, 31, 23, 30);

it('counts calendar days across midnight and new year', () => {
  expect(daysBetween(now, new Date(2027, 0, 1, 0, 5))).toBe(1);
  expect(daysBetween(now, new Date(2026, 11, 31, 0, 0))).toBe(0);
  expect(daysBetween(now, new Date(2026, 11, 29, 23, 59))).toBe(-2);
});

it('treats only pending tasks past their due date as overdue', () => {
  const past = new Date(2026, 11, 31, 23, 29).toISOString();
  const future = new Date(2026, 11, 31, 23, 31).toISOString();
  expect(isOverdue({ dueDate: past, completedAt: null }, now)).toBe(true);
  expect(isOverdue({ dueDate: past, completedAt: past }, now)).toBe(false);
  expect(isOverdue({ dueDate: future, completedAt: null }, now)).toBe(false);
});

it('starts new tasks at 11:59 PM tomorrow', () => {
  expect(defaultDueDate(now)).toEqual(new Date(2027, 0, 1, 23, 59));
});

it('combines a day with a time', () => {
  expect(combineDateAndTime(new Date(2026, 5, 1, 8, 15), now)).toEqual(
    new Date(2026, 5, 1, 23, 30)
  );
});

it('names nearby days', () => {
  expect(formatDue(new Date(2027, 0, 1, 9).toISOString(), now)).toMatch(/^Tomorrow, /);
  expect(formatDue(new Date(2027, 0, 9, 9).toISOString(), now)).toMatch(/9 Jan, /);
});
