import {
  formatCountdown,
  isWorthKeeping,
  secondsLeft,
  sessionEnd,
  suggestLength,
} from './focus';

const start = new Date(2026, 11, 28, 16, 0);
const session = { startedAt: start.toISOString(), plannedMinutes: 25 };
const after = (minutes: number) => new Date(start.getTime() + minutes * 60_000);

it('counts down from the saved start time', () => {
  expect(secondsLeft(session, start)).toBe(25 * 60);
  expect(secondsLeft(session, after(10.5))).toBe(14.5 * 60);
  expect(secondsLeft(session, after(300))).toBe(0);
});

it('does not add time if the phone clock is set back', () => {
  expect(secondsLeft(session, after(-60))).toBe(25 * 60);
  expect(sessionEnd(session, after(-60))).toEqual(start);
});

it('does not count time after the planned end as study', () => {
  expect(sessionEnd(session, after(10))).toEqual(after(10));
  expect(sessionEnd(session, after(200))).toEqual(after(25));
});

it('drops sessions stopped within a minute', () => {
  expect(isWorthKeeping(session, after(0.5))).toBe(false);
  expect(isWorthKeeping(session, after(1))).toBe(true);
});

it('suggests the shortest length that covers the estimate', () => {
  expect([15, 25, 30, 45, 120].map(suggestLength)).toEqual([25, 25, 45, 45, 60]);
});

it('formats the time left', () => {
  expect([1500, 754, 60, 9, 0].map(formatCountdown)).toEqual([
    '25:00',
    '12:34',
    '1:00',
    '0:09',
    '0:00',
  ]);
});
