import { makeExam, makeExamUnit, makePaper, makeTask } from '@/testing/fixtures';
import type { StudySession } from '@/types';

import { formatDuration, type ReviewData, reviewWeek } from './weekly-review';

/** Sunday 27 December 2026, 6 PM. The week started on Monday the 21st. */
const now = new Date(2026, 11, 27, 18);
const at = (day: number, hour = 12, minute = 0) =>
  new Date(2026, 11, day, hour, minute).toISOString();
const physics = { id: 'subject', name: 'Physics', color: '#000000' };
const chemistry = { id: 'chemistry', name: 'Chemistry', color: '#000000' };
const session = (startedAt: string, endedAt: string | null, subjectId = 'subject') =>
  ({ subjectId, startedAt, endedAt }) as StudySession;

const review = (data: Partial<ReviewData> = {}, time = now) =>
  reviewWeek(time, {
    subjects: [physics],
    tasks: [],
    exams: [],
    sessions: [],
    papers: [],
    catchUps: [],
    ...data,
  });

it('covers Monday to Sunday', () => {
  for (const time of [now, new Date(2026, 11, 21, 0, 0), new Date(2026, 11, 27, 23, 59)]) {
    const { from, to } = review({}, time);
    expect([from, to]).toEqual([new Date(2026, 11, 21), new Date(2026, 11, 27)]);
  }
});

it('counts only what was done this week', () => {
  const { tasksDone, papersDone } = review({
    tasks: [
      makeTask({ completedAt: at(21, 0) }),
      makeTask({ completedAt: at(20, 23, 59) }),
      makeTask(),
    ],
    papers: [makePaper({ doneAt: at(27) }), makePaper({ doneAt: at(19) })],
  });
  expect([tasksDone, papersDone]).toEqual([1, 1]);
});

it('adds up finished sessions per subject and finds the one with the least time', () => {
  const result = review({
    subjects: [chemistry, physics],
    sessions: [
      session(at(22, 10), at(22, 10, 45)),
      session(at(23, 10), at(23, 10, 25)),
      session(at(24, 10), at(24, 10, 25), 'chemistry'),
      session(at(27, 17), null, 'chemistry'),
      session(at(20, 10), at(20, 11)),
    ],
  });
  expect(result.subjects.map(({ name, minutes }) => [name, minutes])).toEqual([
    ['Physics', 70],
    ['Chemistry', 25],
  ]);
  expect(result.studyMinutes).toBe(95);
  expect(result.leastStudied).toBe('Chemistry');
});

describe('suggestion', () => {
  const units = ['a', 'b', 'c', 'd'].map((unitId) => makeExamUnit({ unitId }));
  const exam = makeExam({ createdAt: at(1), examDate: at(29, 8), units });
  const catchUps = [makeTask({ title: 'Catch up: Physics tuition' })];
  const sessions = [session(at(22, 10), at(22, 11))];

  it('puts an exam that is behind first, then catching up, then the least studied', () => {
    const subjects = [physics, chemistry];
    expect(review({ exams: [exam], catchUps }).suggestion).toBe(
      'Revise 2 units a day for Physics Term test. It is in 2 days.'
    );
    expect(review({ catchUps, subjects, sessions }).suggestion).toBe(
      'Start with "Catch up: Physics tuition".'
    );
    expect(review({ subjects, sessions }).suggestion).toMatch(/^Give Chemistry/);
  });

  it('always has something to say', () => {
    expect(review().suggestion).toMatch(/25-minute/);
    expect(review({ sessions }).suggestion).toBe('Keep going like this.');
  });
});

it('formats durations', () => {
  expect([0, 45, 60, 130].map(formatDuration)).toEqual(['0 min', '45 min', '1 h', '2 h 10 min']);
});
